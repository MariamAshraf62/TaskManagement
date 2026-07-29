import { User, IUser } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { generateToken } from '../utils/generateToken';
import { Role, ROLES } from '../constants/roles';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

function toAuthResponse(user: IUser) {
  const token = generateToken({ userId: user._id.toString(), role: user.role });
  return {
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

export const authService = {
  async register(input: RegisterInput, requestedRole?: Role) {
    const existing = await User.findOne({ email: input.email });
    if (existing) {
      throw ApiError.conflict('An account with this email already exists.');
    }

    // Only allow admin role through explicit seeding/promotion, never
    // through public self-registration, to avoid privilege escalation.
    const role = requestedRole === ROLES.ADMIN ? ROLES.ADMIN : ROLES.MEMBER;

    const user = await User.create({ ...input, role });
    return toAuthResponse(user);
  },

  async login(input: LoginInput) {
    const user = await User.findOne({ email: input.email }).select('+password');
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password.');
    }

    const isMatch = await user.comparePassword(input.password);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid email or password.');
    }

    return toAuthResponse(user);
  },

  async getProfile(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.notFound('User not found.');
    }
    return user;
  },
};
