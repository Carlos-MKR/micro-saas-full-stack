import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findById(userId: string): Promise<UserDocument | null> {
    return this.userModel.findById(userId).exec();
  }

  async create(userData: Partial<User>): Promise<UserDocument> {
    const createdUser = new this.userModel(userData);
    return createdUser.save();
  }

  async findAll(): Promise<UserDocument[]> {
    return this.userModel.find().exec();
  }

  async updateSubscription(userId: string, status: string, stripeSubscriptionId: string, stripeCustomerId: string, planName: string) {
    console.log(`[UsersService] Actualizando suscripción para userId: ${userId}, status: ${status}, plan: ${planName}`);
    const result = await this.userModel.findByIdAndUpdate(userId, {
      subscriptionStatus: status,
      stripeSubscriptionId,
      stripeCustomerId,
      planName
    }, { returnDocument: 'after' }).exec();
    console.log(`[UsersService] Resultado actualización:`, result);
    return result;
  }
}
