import React, { useState, useEffect } from 'react'
import { Loader } from 'semantic-ui-react'
import { BodyWrapper, loaderData } from '../Layout/BodyWrapper.jsx'
import TalentCard from '../TalentFeed/TalentCard.jsx'
import { loadWatchlist, setWatching } from './watchlistApi.js'

export default function TalentWatchlist() {
    const [loader, setLoader] = useState(() => {
        const initialLoader = TalentUtil.deepCopy(loaderData);
        initialLoader.allowedUsers.push("Employer");
        initialLoader.allowedUsers.push("Recruiter");
        return initialLoader;
    });
    const [talents, setTalents] = useState([]);
    const [loading, setLoading] = useState(true);

    const init = () => {
        const newLoader = TalentUtil.deepCopy(loader);
        newLoader.isLoading = false;
        setLoader(newLoader);
    };

    useEffect(() => {
        init();
        loadWatchlist(watched => {
            setTalents(watched);
            setLoading(false);
        });
    }, []);

    // Everything on this page is watched, so clicking the star always removes the talent.
    const removeFromWatchlist = talentId => {
        setWatching(talentId, false, () => {
            setTalents(previous => previous.filter(talent => talent.id !== talentId));
        });
    };

    const renderWatchlist = () => {
        if (loading) {
            return <Loader active inline='centered' />;
        }
        if (talents.length === 0) {
            return <p>Your watchlist is empty. Click the star on a talent in the Talent Feed to add them here.</p>;
        }
        return talents.map(talent =>
            <TalentCard key={talent.id} talent={talent} isWatched onToggleWatch={removeFromWatchlist} />
        );
    };

    return (
        <BodyWrapper reload={init} loaderData={loader}>
            <div className="ui container">
                <div className="ui grid talent-feed">
                    <div className="four wide column" />
                    <div className="eight wide column">
                        <h2>Talent Watchlist</h2>
                        {renderWatchlist()}
                    </div>
                </div>
            </div>
        </BodyWrapper>
    );
}
