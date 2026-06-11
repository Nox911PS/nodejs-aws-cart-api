import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { Cart, CartStatuses } from '../models';
import { PutCartPayload } from 'src/order/type';
import { CartEntity, CartItemEntity, CartStatus } from '../entities';

@Injectable()
export class CartService {
  private readonly logger = new Logger(CartService.name);
  private userCarts: Record<string, Cart> = {};

  constructor(
    @InjectRepository(CartEntity)
    private readonly cartRepository: Repository<CartEntity>,
    @InjectRepository(CartItemEntity)
    private readonly cartItemRepository: Repository<CartItemEntity>,
  ) {}

  async findByUserId(userId: string): Promise<Cart> {
    try {
      // Try to fetch from database
      const dbCart = await this.cartRepository.findOne({
        where: { userId },
        relations: { items: true },
      });

      if (dbCart) {
        return this.mapEntityToCart(dbCart);
      }
    } catch (error) {
      this.logger.warn(
        `Failed to fetch cart from database for user ${userId}`,
        error,
      );
    }

    // Fallback to in-memory storage
    return this.userCarts[userId];
  }

  async createByUserId(userId: string): Promise<Cart> {
    const timestamp = new Date();

    try {
      // Create in database
      const newCart = this.cartRepository.create({
        userId,
        status: CartStatus.OPEN,
        items: [],
      });

      const savedCart = await this.cartRepository.save(newCart);
      this.logger.log(`Cart created in database for user ${userId}`);
      return this.mapEntityToCart(savedCart);
    } catch (error) {
      this.logger.error(
        `Failed to create cart in database for user ${userId}`,
        error,
      );

      // Fallback: create in memory
      const userCart = {
        id: randomUUID(),
        user_id: userId,
        created_at: timestamp,
        updated_at: timestamp,
        status: CartStatuses.OPEN,
        items: [],
      };

      this.userCarts[userId] = userCart;
      return userCart;
    }
  }

  async findOrCreateByUserId(userId: string): Promise<Cart> {
    const userCart = await this.findByUserId(userId);

    if (userCart) {
      return userCart;
    }

    return this.createByUserId(userId);
  }

  async updateByUserId(userId: string, payload: PutCartPayload): Promise<Cart> {
    const userCart = await this.findOrCreateByUserId(userId);

    // Ensure userCart is valid
    if (!userCart) {
      throw new Error(`Failed to get or create cart for user ${userId}`);
    }

    try {
      // Update in database
      const cart = await this.cartRepository.findOne({
        where: { userId },
        relations: { items: true },
      });

      if (cart) {
        let cartChanged = false;
        const existingItem = cart.items.find(
          (item) => item.productId === payload.product?.id,
        );

        if (payload.count === 0 && existingItem) {
          // Remove item
          await this.cartItemRepository.remove(existingItem);
          cartChanged = true;
        } else if (existingItem) {
          // Update item count
          existingItem.count = payload.count;
          await this.cartItemRepository.save(existingItem);
          cartChanged = true;
        } else if (payload.count > 0) {
          // Add new item
          const cartItem = this.cartItemRepository.create({
            cart,
            cartId: cart.id,
            productId: payload.product?.id,
            count: payload.count,
          });
          await this.cartItemRepository.save(cartItem);
          cartChanged = true;
        }

        if (cartChanged) {
          await this.touchCart(cart);
        }

        const updatedCart = await this.cartRepository.findOne({
          where: { userId },
          relations: { items: true },
        });

        if (updatedCart) {
          return this.mapEntityToCart(updatedCart);
        }
      }
    } catch (error) {
      this.logger.error(
        `Failed to update cart in database for user ${userId}`,
        error,
      );
    }

    // Fallback: update in memory
    if (!userCart.items || !Array.isArray(userCart.items)) {
      userCart.items = [];
    }

    if (!payload?.product?.id) {
      this.logger.error(`Invalid payload: missing product.id`);
      return userCart;
    }

    const index = userCart.items.findIndex(
      ({ product }) => product?.id === payload.product.id,
    );

    if (index === -1) {
      userCart.items.push(payload);
    } else if (payload.count === 0) {
      userCart.items.splice(index, 1);
    } else {
      userCart.items[index] = payload;
    }

    userCart.updated_at = new Date();

    return userCart;
  }

  async removeByUserId(userId: string): Promise<void> {
    try {
      // Delete from database
      await this.cartRepository.delete({ userId });
      this.logger.log(`Cart deleted from database for user ${userId}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete cart from database for user ${userId}`,
        error,
      );
    }

    // Fallback: remove from memory
    this.userCarts[userId] = null;
  }

  private mapEntityToCart(entity: CartEntity): Cart {
    return {
      id: entity.id,
      user_id: entity.userId,
      created_at: entity.createdAt,
      updated_at: entity.updatedAt,
      status:
        entity.status === CartStatus.OPEN
          ? CartStatuses.OPEN
          : CartStatuses.ORDERED,
      items: entity.items
        ? entity.items.map((item) => ({
            product: {
              id: item.productId,
              title: '',
              description: '',
              price: 0,
            },
            count: item.count,
          }))
        : [],
    };
  }

  private async touchCart(cart: CartEntity): Promise<void> {
    await this.cartRepository.save(
      this.cartRepository.create({
        id: cart.id,
        userId: cart.userId,
        status: cart.status,
      }),
    );
  }
}
