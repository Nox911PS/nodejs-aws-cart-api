import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseConfigService } from './database-config.service';
import { CartEntity, CartItemEntity } from '../cart/entities';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useClass: DatabaseConfigService,
    }),
    TypeOrmModule.forFeature([CartEntity, CartItemEntity]),
  ],
  providers: [DatabaseConfigService],
  exports: [DatabaseConfigService, TypeOrmModule],
})
export class DatabaseModule {}
