import { Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class FirebaseService {
  constructor(private readonly configService: ConfigService) {
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: this.configService.get<string>('FIREBASE_PROJECT_ID'),
          clientEmail: this.configService.get<string>('FIREBASE_CLIENT_EMAIL'),
          privateKey: this.configService
            .get<string>('FIREBASE_PRIVATE_KEY')
            .replace(/\\n/g, '\n'),
        }),
      });
    }
  }

  async sendMessage(payload: admin.messaging.TokenMessage) {
    await admin.messaging().send({
      token: payload.token,
      notification: {
        title: payload.notification.title,
        body: payload.notification.body,
      },
      data: payload.data,
      ...this.getDefaults(),
    });
  }

  async sendMessageToMany(payload: admin.messaging.MulticastMessage) {
    await admin.messaging().sendEachForMulticast({
      notification: {
        title: payload.notification.title,
        body: payload.notification.body,
      },
      tokens: payload.tokens,
      data: payload.data,
      ...this.getDefaults(),
    });
  }

  private getDefaults() {
    return {
      android: {
        priority: 'high' as const,
        notification: {
          sound: 'default',
          channelId: 'default',
        },
      },
      apns: {
        headers: {
          'apns-priority': '10',
        },
        payload: {
          aps: {
            contentAvailable: true,
            sound: 'default',
          },
        },
      },
    };
  }
}
