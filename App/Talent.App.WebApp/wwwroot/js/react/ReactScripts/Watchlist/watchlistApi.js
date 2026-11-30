import Cookies from 'js-cookie'

// AJAX calls for the employer/recruiter talent watchlist (Listing service).
const WATCHLIST_URL = () => TalentApi.listing + '/listing/listing';

function request(url, type, onSuccess, errorMessage) {
    const cookies = Cookies.get('talentAuthToken');
    $.ajax({
        url: url,
        headers: {
            'Authorization': 'Bearer ' + cookies,
            'Content-Type': 'application/json'
        },
        type: type,
        success: res => {
            if (res.success) {
                onSuccess(res.data);
            } else {
                TalentUtil.notification.show(errorMessage, "error", null, null);
            }
        },
        error: () => TalentUtil.notification.show(errorMessage, "error", null, null)
    });
}

// Ids of the talents the current employer is watching.
export function loadWatchlistIds(onSuccess) {
    request(WATCHLIST_URL() + '/getWatchlistIds', "GET", ids => onSuccess(ids || []), "Couldn't load your watchlist");
}

// Talent cards (same shape as the talent feed) for the current employer's watchlist.
export function loadWatchlist(onSuccess) {
    request(WATCHLIST_URL() + '/getWatchlist', "GET", talents => onSuccess(talents || []), "Couldn't load your watchlist");
}

export function setWatching(talentId, isWatching, onSuccess) {
    const query = '?talentId=' + encodeURIComponent(talentId) + '&isWatching=' + isWatching;
    request(WATCHLIST_URL() + '/watchTalent' + query, "POST", () => onSuccess(), "Couldn't update your watchlist");
}
