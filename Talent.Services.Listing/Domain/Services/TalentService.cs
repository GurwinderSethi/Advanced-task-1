using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Talent.Common.Contracts;
using Talent.Common.Models;
using Talent.Common.Security;
using Talent.Services.Talent.Domain.Contracts;

namespace Talent.Services.Talent.Domain.Services
{
    public class TalentService : ITalentService
    {
        private readonly IRepository<Employer> _employerRepository;
        private readonly IRepository<User> _talentRepository;
        private readonly IRepository<Recruiter> _recruiterRepository;
        private readonly IUserAppContext _userAppContext;

        public TalentService(IRepository<Employer> employerRepository,
            IRepository<User> talentRepository,
            IRepository<Recruiter> recruiterRepository,
            IUserAppContext userAppContext
            )
        {
            _employerRepository = employerRepository;
            _recruiterRepository = recruiterRepository;
            _userAppContext = userAppContext;
            _talentRepository = talentRepository;
        }

        public async Task<IEnumerable<string>> GetTalentWatchlistIds(string employerId)
        {
            var owner = await GetWatchlistOwner(employerId);
            if (owner == null)
            {
                throw new ApplicationException("Employer or recruiter not found");
            }
            return (owner.TalentWatchlist ?? Enumerable.Empty<string>()).ToList();
        }

        public async Task SetWatchingTalent(string employerId, string talentId, bool isWatching)
        {
            var owner = await GetWatchlistOwner(employerId);
            if (owner == null)
            {
                throw new ApplicationException("Employer or recruiter not found");
            }

            var watchlist = (owner.TalentWatchlist ?? new List<string>()).ToList();

            if (isWatching)
            {
                // Only allow watching a talent that actually exists, and never add the same one twice.
                var talent = await _talentRepository.GetByIdAsync(talentId);
                if (talent == null || talent.IsDeleted)
                {
                    throw new ApplicationException("Talent not found");
                }
                if (!watchlist.Contains(talentId))
                {
                    watchlist.Add(talentId);
                }
            }
            else
            {
                watchlist.Remove(talentId);
            }

            owner.TalentWatchlist = watchlist;
            owner.UpdatedBy = employerId;
            owner.UpdatedOn = DateTime.UtcNow;

            // Employers and recruiters live in different collections, so save to the one it came from.
            if (owner is Recruiter recruiter)
            {
                await _recruiterRepository.Update(recruiter);
            }
            else
            {
                await _employerRepository.Update(owner);
            }
        }

        // The watchlist belongs to either an employer or a recruiter (Recruiter extends Employer).
        private async Task<Employer> GetWatchlistOwner(string employerId)
        {
            if (string.IsNullOrWhiteSpace(employerId))
            {
                return null;
            }
            Employer employer = await _employerRepository.GetByIdAsync(employerId);
            if (employer != null)
            {
                return employer;
            }
            return await _recruiterRepository.GetByIdAsync(employerId);
        }
    }
}
