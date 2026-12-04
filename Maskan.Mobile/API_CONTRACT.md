# Maskan API Contract

Base URL: `http://<SERVER_IP>:<SERVER_PORT>/api` (the app reads it from `src/config.ts`).
All bodies are JSON unless marked **multipart**. All routes except `/auth/*` need the header
`Authorization: Bearer <token>`. Return `401` for a missing or invalid token (the app logs the user out).

Errors: respond with an HTTP error status and `{ "message": "Human readable text" }`. The app shows `message` to the user.

IDs are strings. Prices are numbers in EGP (rent is per month). Image fields are URLs; relative paths such as
`/uploads/a.jpg` are also accepted (the app prefixes them with `http://<SERVER_IP>:<SERVER_PORT>`).

## Shapes

```ts
User      { id, name, email, phone?, avatar? }
Agent     { id, name, phone, avatar? }
Property  {
  id, title,
  type: 'Apartment'|'Villa'|'Townhouse'|'Duplex'|'Chalet'|'Penthouse'|'Studio',
  listingType: 'sale'|'rent',
  category?: 'residential'|'new_projects'|'commercial',
  location,            // e.g. "New Cairo"
  price, beds, baths, area,   // area in m²
  description,
  amenities: string[],        // e.g. ["Swimming Pool","Gym","Security","Parking","Garden","Elevator"]
  images: string[],
  latitude, longitude,
  agent: Agent,
  isSaved: boolean,           // is it in the CURRENT user's favorites
  createdAt?: ISO string
}
ChatSummary { id, peer: { id, name, avatar?, subtitle? }, lastMessage, updatedAt: ISO, unread: number, propertyId? }
Message     { id, chatId, senderId, text, createdAt: ISO }
SavedSearch { id, label, filters: SearchFilters }
Notification{ id, title, body, createdAt: ISO }
```

## Auth

| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/auth/login` | `{ email, password }` | `{ token, user: User }` |
| POST | `/auth/register` | `{ name, email, password, confirmPassword }` | `{ token, user: User }` |

## Profile

| Method | Path | Body | Response |
|---|---|---|---|
| PUT | `/users/me` | **multipart**: `name`, `phone?`, `avatar?` (file) | `User` |

## Properties

| Method | Path | Notes | Response |
|---|---|---|---|
| GET | `/properties` | Query params below | `{ items: Property[], total: number }` |
| GET | `/properties/featured` | ~6 properties for the home screen | `Property[]` |
| GET | `/properties/mine` | Listings created by the current user | `Property[]` |
| GET | `/properties/:id` | | `Property` |
| POST | `/properties` | **multipart**: `title, type, listingType, location, price, beds, baths, area, description, latitude, longitude`, `amenities` (JSON string, e.g. `["Gym","Security"]`), `images` (repeated file field) | `Property` |

`GET /properties` query params (all optional): `query` (matches title/location, case-insensitive; the app may send
`"Cairo, Egypt"`, so match on the part before the comma), `listingType` (`sale|rent`), `propertyType`, `category`,
`minPrice`, `maxPrice`, `bedrooms` (minimum number of beds). Pagination is not used yet; return everything, `total` = count.

## Favorites

| Method | Path | Response |
|---|---|---|
| GET | `/favorites` | `Property[]` (with `isSaved: true`) |
| PUT | `/favorites/:propertyId` | `204` or `{}` |
| DELETE | `/favorites/:propertyId` | `204` or `{}` |

## Saved searches

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/saved-searches` | | `SavedSearch[]` |
| POST | `/saved-searches` | `{ label, filters }` | `SavedSearch` |
| DELETE | `/saved-searches/:id` | | `204` or `{}` |

## Chat (the app polls every few seconds, no sockets needed)

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/chats` | | `ChatSummary[]` newest first |
| POST | `/chats` | `{ propertyId }` | `ChatSummary`; reuse the existing chat for that user + agent + property if there is one |
| GET | `/chats/:id/messages` | | `Message[]` oldest first; mark the other side's messages as read (`unread = 0`) |
| POST | `/chats/:id/messages` | `{ text }` | `Message` |

## Notifications

| Method | Path | Response |
|---|---|---|
| GET | `/notifications` | `Notification[]` |

## Express notes for the backend dev

- Enable CORS and `express.json()`; use `multer` for the multipart routes and serve uploads with `express.static`.
- Listen on `0.0.0.0` (not just `localhost`) so the emulator or phone can reach it: `app.listen(3000, '0.0.0.0')`.
- The Android app uses plain `http`; cleartext traffic is already enabled in `app.json`.
