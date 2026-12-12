import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TagsModule } from './tags/tags.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

const observeAppKey = process.env.OBSERVE_APP_KEY;
const observeAppSecret = process.env.OBSERVE_APP_SECRET;

@Module({
  imports: [
    // Distributed tracing, correlated logs, metrics and error telemetry.
    // Link the app with `npx @nestjs/observe link`, which writes the key pair
    // to .env. Without real credentials the module stays disabled so local
    // development and tests never send telemetry.
    ...(observeAppKey && observeAppSecret
      ? [
          ObserveModule.forRoot({
            appKey: observeAppKey,
            appSecret: observeAppSecret,
            serviceId: 'backend',
          }),
        ]
      : []),
    TagsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
