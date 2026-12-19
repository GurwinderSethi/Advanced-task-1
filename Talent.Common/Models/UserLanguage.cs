using Talent.Common.Contracts;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;
using System.Collections.Generic;
using System.Text;

namespace Talent.Common.Models
{
    public class UserLanguage : IMongoCommon
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; }
        [BsonRepresentation(BsonType.ObjectId)]
        public string UserId { get; set; }
        public string Language { get; set; }
        // Spoken proficiency (kept under its original name so existing data still loads).
        public string LanguageLevel { get; set; }
        // Written proficiency; empty for languages saved before it was added.
        public string WrittenLevel { get; set; }
        public bool IsDeleted { get; set; }
    }
}
