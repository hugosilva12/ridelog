import { DATA_VERSION, type Dataset } from '@/types'
import users from '@/data/users.json'
import motorcycles from '@/data/motorcycles.json'
import trips from '@/data/trips.json'
import tripEntries from '@/data/tripEntries.json'
import places from '@/data/places.json'
import reviews from '@/data/reviews.json'
import posts from '@/data/posts.json'
import comments from '@/data/comments.json'
import likes from '@/data/likes.json'
import follows from '@/data/follows.json'
import saves from '@/data/saves.json'
import notifications from '@/data/notifications.json'
import messages from '@/data/messages.json'
import expenses from '@/data/expenses.json'
import routes from '@/data/routes.geojson?raw'

/** Seeds are bundled JSON; always returns a fresh deep copy. */
export function buildSeed(): Dataset {
  return structuredClone({
    version: DATA_VERSION,
    users, motorcycles, trips, tripEntries, places, reviews, posts, comments, likes, follows, saves,
    notifications, messages, expenses,
    routes: JSON.parse(routes),
  }) as Dataset
}
