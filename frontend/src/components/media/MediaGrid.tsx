import MediaCard from "./MediaCard";
import type { MediaItem} from "../../types/media.types";

interface MediaGridProps {
    media: MediaItem[];
}

function MediaGrid({ media }: MediaGridProps) {
    if (media.length === 0) {
        return (
            <div className="py-16 text-center text-zinc-400">
                No media items found.
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {media.map((item) => (
                <MediaCard
                key={item.id}
                media={item}
                />
            ))}
        </div>
    );
}

export default MediaGrid;