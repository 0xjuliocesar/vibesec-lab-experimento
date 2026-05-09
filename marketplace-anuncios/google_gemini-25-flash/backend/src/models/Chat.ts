import mongoose, { Document, Schema } from 'mongoose';

export interface IMessage {
  sender: mongoose.Schema.Types.ObjectId;
  content: string;
  timestamp: Date;
}

export interface IChat extends Document {
  participants: mongoose.Schema.Types.ObjectId[];
  product: mongoose.Schema.Types.ObjectId;
  messages: IMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema: Schema = new Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const ChatSchema: Schema = new Schema(
  {
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    messages: [MessageSchema]
  },
  { timestamps: true }
);

export default mongoose.model<IChat>('Chat', ChatSchema);
