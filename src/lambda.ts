import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import express from 'express';
import serverless from 'serverless-http';
import { AuthService } from './auth';
import { UsersService } from './users';
import { AppController } from './app.controller';
import { LocalStrategy, BasicStrategy, JwtStrategy } from './auth/strategies';
import { CartService } from './cart';
import { OrderService } from './order';
import { CartController } from './cart/cart.controller';

let server: any;

async function bootstrap() {
  const expressApp = express();
  expressApp.use(express.json({ limit: '10mb' }));
  expressApp.use(express.urlencoded({ limit: '10mb', extended: true }));

  const nestApp = await NestFactory.create(
    AppModule,
    new ExpressAdapter(expressApp),
  );

  nestApp.enableCors();

  await nestApp.init();

  // Manual DI injection for Lambda bundling compatibility
  const authService = nestApp.get(AuthService) as any;
  const usersService = nestApp.get(UsersService) as any;
  const appController = nestApp.get(AppController) as any;

  if (appController && !appController.authService) {
    appController.authService = authService;
  }

  if (authService && !authService.usersService) {
    authService.usersService = usersService;
  }

  // Manual DI injection for Passport strategies (fix for Lambda bundling issues)
  const localStrategy = nestApp.get(LocalStrategy) as any;
  const basicStrategy = nestApp.get(BasicStrategy) as any;
  const jwtStrategy = nestApp.get(JwtStrategy) as any;

  if (localStrategy && !localStrategy.authService) {
    localStrategy.authService = authService;
  }

  if (basicStrategy && !basicStrategy.authService) {
    basicStrategy.authService = authService;
  }

  if (jwtStrategy && !jwtStrategy.authService) {
    jwtStrategy.authService = authService;
  }

  // Manual DI injection for CartController (fix for Lambda bundling issues)
  const cartService = nestApp.get(CartService) as any;
  const orderService = nestApp.get(OrderService) as any;
  const cartController = nestApp.get(CartController) as any;

  if (cartController && !cartController.cartService) {
    cartController.cartService = cartService;
  }

  if (cartController && !cartController.orderService) {
    cartController.orderService = orderService;
  }

  expressApp.use((err: any, req: any, res: any) => {
    res.status(err?.status || 500).json({
      statusCode: err?.status || 500,
      message: err?.message || 'Internal server error test',
    });
  });

  return serverless(expressApp);
}

export const handler = async (event: any, context: any) => {
  // TESTING: Prevent Lambda from waiting for empty event loop (pending connections)
  // This allows Lambda to respond immediately without waiting for database connection cleanup
  context.callbackWaitsForEmptyEventLoop = false;

  if (!server) {
    server = await bootstrap();
  }
  return server(event, context);
};
