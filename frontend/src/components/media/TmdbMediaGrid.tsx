import TmdbMediaCard from "./TmdbMediaCard";

import type {
    ExternalMediaItem
} from "../../types/tmdb.types";

interface TmdbMediaGridProps {
    media: ExternalMediaItem[];
}

function TmdbMediaGrid({ media }: TmdbMediaGridProps) {

    if (media.length === 0) {
        return (
            <div className="py-16 text-center text-zinc-400">
                No matching media found.
            </div>
        );
    }

    return (

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">

            {media.map(item => (

                <TmdbMediaCard
                    key={item.external_id}
                    media={item}
                />

            ))}

        </div>

    );
}

export default TmdbMediaGrid;