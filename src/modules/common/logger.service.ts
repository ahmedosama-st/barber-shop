import {
  Injectable,
  LoggerService as NestLoggerService,
  LogLevel,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Sentry from '@sentry/node';
import axios from 'axios';

@Injectable()
export class LoggerService implements NestLoggerService {
  private readonly slackWebhookUrl: string;
  private readonly env: string;

  constructor(private readonly configService: ConfigService) {
    this.env = this.configService.get<string>('NODE_ENV', 'local');
    this.slackWebhookUrl = this.configService.get<string>(
      'SLACK_WEBHOOK_URL',
      '',
    );

    if (this.env === 'dev' || this.env === 'production') {
      Sentry.init({
        dsn: this.configService.get<string>('SENTRY_DSN'),
        environment: this.env,
      });
    }
  }

  log(message: string, ...optionalParams: any[]) {
    this.console('log', message, optionalParams);
  }

  error(message: string, trace?: string, ...optionalParams: any[]) {
    this.console('error', message, optionalParams);

    if (this.env === 'dev' || this.env === 'production') {
      Sentry.captureException(new Error(message));
      this.sendToSlack('error', message, trace);
    }
  }

  async warn(message: string, ...optionalParams: any[]) {
    this.console('warn', message, optionalParams);

    if (this.env === 'dev' || this.env === 'production') {
      Sentry.captureMessage(message);
      this.sendToSlack('warn', message);
    }
  }

  debug(message: string, ...optionalParams: any[]) {
    this.console('debug', message, optionalParams);
  }

  verbose(message: string, ...optionalParams: any[]) {
    this.console('verbose', message, optionalParams);
  }

  private console(level: LogLevel, message: string, optionalParams: any[]) {
    if (this.env === 'local') {
      console[level](message, ...optionalParams);
    }
  }

  private async sendToSlack(level: LogLevel, message: string, trace?: string) {
    if (!this.slackWebhookUrl) {
      console.warn('Slack Webhook URL not configured.');
      return;
    }

    const payload = {
      text: `*${level.toUpperCase()}*: ${message}\n${trace ? `\`\`\`${trace}\`\`\`` : ''}`,
    };

    try {
      await axios.post(this.slackWebhookUrl, payload);
    } catch (error) {
      console.error('Failed to send log to Slack:', error.message);
    }
  }
}
