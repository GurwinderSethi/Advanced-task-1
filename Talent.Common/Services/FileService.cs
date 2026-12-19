using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;
using Talent.Common.Aws;
using Talent.Common.Contracts;

namespace Talent.Common.Services
{
    // Stores talent files (photos, videos, CVs) in a private AWS S3 bucket.
    public class FileService : IFileService
    {
        private readonly IAwsService _awsService;
        private readonly string _bucketName;

        public FileService(IAwsService awsService, IOptions<AwsOptions> awsOptions)
        {
            _awsService = awsService;
            _bucketName = awsOptions.Value.BucketName;
        }

        // Read: returns a temporary (1-hour) link to a private file in the bucket.
        public async Task<string> GetFileURL(string id, FileType type)
        {
            if (string.IsNullOrWhiteSpace(id))
            {
                return null;
            }
            return await _awsService.GetPresignedUrlObject(GetKey(id, type), _bucketName);
        }

        // Save: uploads the file under a new unique name and returns that name (null if it failed).
        public async Task<string> SaveFile(IFormFile file, FileType type)
        {
            if (file == null || file.Length == 0)
            {
                return null;
            }

            // A generated name means uploads never collide or overwrite each other.
            var fileName = $"{Guid.NewGuid():N}{Path.GetExtension(file.FileName).ToLower()}";
            using (var stream = file.OpenReadStream())
            {
                var uploaded = await _awsService.PutFileToS3(GetKey(fileName, type), stream, _bucketName);
                return uploaded ? fileName : null;
            }
        }

        // Delete: removes the file from the bucket.
        public async Task<bool> DeleteFile(string id, FileType type)
        {
            if (string.IsNullOrWhiteSpace(id))
            {
                return false;
            }
            return await _awsService.RemoveFileFromS3(GetKey(id, type), _bucketName);
        }

        // The file's path in the bucket, e.g. "photos/3f2a9c.jpg".
        // Path.GetFileName strips any folder parts, so an id can't point outside its folder.
        private static string GetKey(string id, FileType type)
        {
            return $"{GetFolder(type)}/{Path.GetFileName(id)}";
        }

        private static string GetFolder(FileType type)
        {
            switch (type)
            {
                case FileType.ProfilePhoto:
                    return "photos";
                case FileType.UserVideo:
                    return "videos";
                case FileType.UserCV:
                    return "cvs";
                default:
                    throw new ArgumentOutOfRangeException(nameof(type), type, null);
            }
        }
    }
}