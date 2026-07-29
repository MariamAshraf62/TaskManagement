import { Schema, model, Document, Types } from 'mongoose';
import bcrypt from 'bcrypt';
import { ROLES, Role } from '../constants/roles';

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
    },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.MEMBER },
  },
  { timestamps: true }
);

// Hash password before saving, only if it was modified.
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function (candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

// Never leak the password hash, even if `select` is bypassed.
// Ensures every serialized User — whether returned directly or nested
// inside a populated Project/Task (owner, members, assignee, createdBy)
// — always exposes a consistent `id` string and never the password hash.
// Without `virtuals: true`, Mongoose's `id` getter is silently omitted
// from JSON output, which broke ownership checks and assignee dropdowns
// on the frontend (they only had `_id` to work with, not `id`).
userSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret: any) => {
    delete ret.password;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const User = model<IUser>('User', userSchema);
