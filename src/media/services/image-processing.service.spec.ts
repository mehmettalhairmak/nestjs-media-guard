import { BadRequestException, Logger } from '@nestjs/common';
import { ImageProcessingService } from './image-processing.service';

describe('ImageProcessingService', () => {
  let service: ImageProcessingService;

  beforeEach(() => {
    service = new ImageProcessingService();
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('validateImage', () => {
    it('should throw BadRequestException for unsupported mime type', async () => {
      const buffer = Buffer.from('fake-image');

      await expect(
        service.validateImage(buffer, 'application/pdf'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for invalid image data', async () => {
      const buffer = Buffer.from('not-an-image');

      await expect(
        service.validateImage(buffer, 'image/jpeg'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('cleanupFiles', () => {
    it('should not throw when cleaning up non-existent files', () => {
      expect(() => {
        service.cleanupFiles(['/non/existent/path.webp']);
      }).not.toThrow();
    });

    it('should handle empty array', () => {
      expect(() => {
        service.cleanupFiles([]);
      }).not.toThrow();
    });
  });
});
