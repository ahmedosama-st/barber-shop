import {
  Injectable,
  Logger as NestLogger,
  LoggerService as NestLoggerServiceInterface,
  LogLevel,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Sentry from '@sentry/node';
import axios from 'axios';

@Injectable()
export class LoggerService implements NestLoggerServiceInterface {
  private readonly slackWebhookUrl: string;
  private readonly env: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: NestLogger,
  ) {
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
    this.logger.log(message, optionalParams);

    if (this.env === 'dev' || this.env === 'production') {
      Sentry.captureMessage(message);
      this.sendToSlack('error', message);
    }
  }

  error(message: string, trace?: string, ...optionalParams: any[]) {
    this.logger.error(message, optionalParams);
    Sentry.captureException(new Error(message));
    this.sendToSlack('error', message, trace);
  }

  warn(message: string, ...optionalParams: any[]) {
    this.logger.warn(message, optionalParams);

    if (this.env === 'dev' || this.env === 'production') {
      Sentry.captureMessage(message);
      this.sendToSlack('warn', message);
    }
  }

  debug(message: string, ...optionalParams: any[]) {
    this.logger.debug(message, optionalParams);
    Sentry.captureMessage(message);
    this.sendToSlack('debug', message);
  }

  private async sendToSlack(level: LogLevel, message: string, trace?: string) {
    if (!this.slackWebhookUrl) {
      console.warn('Slack Webhook URL not configured.');
      return;
    }

    const payload = {
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*${getLevelEmoji(level)} ${level.toUpperCase()}*: ${message}\n${
              trace ? `\`\`\`${trace}\`\`\`` : ''
            }`,
          },
        },
      ],
    };

    function getLevelEmoji(level: LogLevel): string {
      const emojiLevels = new Map<LogLevel, string>([
        ['error', ':red_circle:'],
        ['warn', ':warning:'],
        ['debug', ':mag:'],
        ['log', ':speech_balloon:'],
      ]);

      return emojiLevels.get(level) || ':information_source:';
    }

    try {
      await axios.post(this.slackWebhookUrl, payload);
    } catch (error) {
      console.error('Failed to send log to Slack:', error.message);
    }
  }
}
