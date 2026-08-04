import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ default: 'user' })
  role: string;

  @Prop({ default: null })
  stripeCustomerId: string;

  @Prop({ default: 'inactive' })
  subscriptionStatus: string;

  @Prop({ default: null })
  planName: string;

  @Prop({ default: null })
  stripeSubscriptionId: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
