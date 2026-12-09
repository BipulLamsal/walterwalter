import { ConfigService } from '@nestjs/config';
import { LocalDisk, S3Disk, type StorageModuleOptions } from '@nestjs/storage';

export function createStorageOptions(config: ConfigService): StorageModuleOptions {
  // STORAGE_DRIVER=s3 in .env -> save to the S3 bucket
  if (config.get('STORAGE_DRIVER') === 's3') {
    return {
      disks: {
        avatars: new S3Disk({
          bucket: config.getOrThrow<string>('S3_AVATARS_BUCKET'),
          region: config.get<string>('AWS_REGION'),
        }),
      },
    };
  }

  // otherwise -> save to the storage/avatars folder on your laptop
  return {
    disks: {
      avatars: new LocalDisk({ root: 'storage/avatars' }),
    },
  };
}
