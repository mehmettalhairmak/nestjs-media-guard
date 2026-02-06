import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { UsersService } from './users.service';
import { User, UserDocument } from './schemas/user.schema';

jest.mock('bcrypt');

describe('UsersService', () => {
  let service: UsersService;
  let model: jest.Mocked<Model<UserDocument>>;

  const mockUser = {
    _id: 'user-id-123',
    email: 'test@example.com',
    passwordHash: 'hashed-password',
    save: jest.fn().mockResolvedValue({
      _id: 'user-id-123',
      email: 'test@example.com',
      passwordHash: 'hashed-password',
    }),
  };

  beforeEach(async () => {
    const mockModel = {
      findOne: jest.fn(),
      findById: jest.fn(),
      findByIdAndUpdate: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getModelToken(User.name),
          useValue: {
            ...mockModel,
            new: jest.fn().mockImplementation(() => mockUser),
            constructor: jest.fn().mockImplementation(() => mockUser),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    model = module.get(getModelToken(User.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findByEmail', () => {
    it('should return user if found', async () => {
      const execMock = jest.fn().mockResolvedValue(mockUser);
      model.findOne.mockReturnValue({ exec: execMock } as any);

      const result = await service.findByEmail('test@example.com');

      expect(model.findOne).toHaveBeenCalledWith({ email: 'test@example.com' });
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      model.findOne.mockReturnValue({ exec: execMock } as any);

      const result = await service.findByEmail('notfound@example.com');

      expect(result).toBeNull();
    });
  });

  describe('findById', () => {
    it('should return user if found', async () => {
      const execMock = jest.fn().mockResolvedValue(mockUser);
      model.findById.mockReturnValue({ exec: execMock } as any);

      const result = await service.findById('user-id-123');

      expect(model.findById).toHaveBeenCalledWith('user-id-123');
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      model.findById.mockReturnValue({ exec: execMock } as any);

      const result = await service.findById('invalid-id');

      expect(result).toBeNull();
    });
  });

  describe('updateRefreshToken', () => {
    it('should hash and update refresh token', async () => {
      const execMock = jest.fn().mockResolvedValue(mockUser);
      model.findByIdAndUpdate.mockReturnValue({ exec: execMock } as any);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-refresh-token');

      await service.updateRefreshToken('user-id-123', 'refresh-token');

      expect(bcrypt.hash).toHaveBeenCalledWith('refresh-token', 12);
      expect(model.findByIdAndUpdate).toHaveBeenCalledWith('user-id-123', {
        refreshToken: 'hashed-refresh-token',
      });
    });

    it('should set refresh token to null when provided null', async () => {
      const execMock = jest.fn().mockResolvedValue(mockUser);
      model.findByIdAndUpdate.mockReturnValue({ exec: execMock } as any);

      await service.updateRefreshToken('user-id-123', null);

      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(model.findByIdAndUpdate).toHaveBeenCalledWith('user-id-123', {
        refreshToken: null,
      });
    });
  });
});
