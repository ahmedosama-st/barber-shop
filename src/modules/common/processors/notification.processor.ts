import { Processor, WorkerHost } from '@nestjs/bullmq';
import { QUEUES } from '@common/constants';
import { Job } from 'bullmq';
import { FirebaseService } from '@common/firebase.service';

@Processor(QUEUES.notifications, { concurrency: 5 })
export class NotificationProcessor extends WorkerHost {
  constructor(private readonly firebaseService: FirebaseService) {
    super();
  }

  async process(job: Job) {
    if (job.name === 'notifyCustomersAboutCancellation') {
      await this.firebaseService.sendMessageToMany({
        tokens: job.data.tokens,
        notification: job.data.notification,
      });
    }

    await this.firebaseService.sendMessage({
      token: job.data.tokens,
      notification: job.data.notification,
    });
  }
}
