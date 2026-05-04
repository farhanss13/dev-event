import { HydratedDocument, Model, Schema, model, models } from "mongoose";

export interface IEvent {
  title: string;
  slug?: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

type EventDocument = HydratedDocument<IEvent>;
type RequiredStringField =
  | "title"
  | "description"
  | "overview"
  | "image"
  | "venue"
  | "location"
  | "date"
  | "time"
  | "mode"
  | "audience"
  | "organizer";

const REQUIRED_STRING_FIELDS: RequiredStringField[] = [
  "title",
  "description",
  "overview",
  "image",
  "venue",
  "location",
  "date",
  "time",
  "mode",
  "audience",
  "organizer",
];

function assertNonEmptyString(value: string, fieldName: string): string {
  const normalized = value.trim();

  if (!normalized) {
    throw new Error(`${fieldName} is required and cannot be empty.`);
  }

  return normalized;
}

function normalizeStringArray(values: string[], fieldName: string): string[] {
  if (!Array.isArray(values) || values.length === 0) {
    throw new Error(`${fieldName} must contain at least one item.`);
  }

  return values.map((item) => assertNonEmptyString(item, `${fieldName} item`));
}

function createSlug(title: string): string {
  const slug = title
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!slug) {
    throw new Error("Unable to generate slug from title.");
  }

  return slug;
}

function normalizeDate(value: string): string {
  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error("date must be a valid date value.");
  }

  // Store dates in ISO format for consistency across environments.
  return parsedDate.toISOString();
}

function normalizeTime(value: string): string {
  const input = value.trim();
  const twentyFourHourMatch = input.match(/^([01]?\d|2[0-3]):([0-5]\d)$/);

  if (twentyFourHourMatch) {
    const [, hour, minute] = twentyFourHourMatch;
    return `${hour.padStart(2, "0")}:${minute}`;
  }

  const twelveHourMatch = input.match(/^(0?[1-9]|1[0-2]):([0-5]\d)\s*([aApP][mM])$/);

  if (twelveHourMatch) {
    const [, hour, minute, period] = twelveHourMatch;
    let normalizedHour = Number.parseInt(hour, 10) % 12;

    if (period.toUpperCase() === "PM") {
      normalizedHour += 12;
    }

    // Persist time in 24-hour HH:mm format.
    return `${String(normalizedHour).padStart(2, "0")}:${minute}`;
  }

  throw new Error("time must be in HH:mm or h:mm AM/PM format.");
}

const eventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, trim: true, lowercase: true },
    description: { type: String, required: true, trim: true },
    overview: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    mode: { type: String, required: true, trim: true },
    audience: { type: String, required: true, trim: true },
    agenda: { type: [String], required: true },
    organizer: { type: String, required: true, trim: true },
    tags: { type: [String], required: true },
  },
  {
    timestamps: true,
  }
);

eventSchema.pre("save", function () {
  const event = this as EventDocument;

  for (const field of REQUIRED_STRING_FIELDS) {
    event[field] = assertNonEmptyString(event[field], field);
  }

  event.agenda = normalizeStringArray(event.agenda, "agenda");
  event.tags = normalizeStringArray(event.tags, "tags");

  // Regenerate slug only when title changes to keep URLs stable.
  if (event.isModified("title")) {
    event.slug = createSlug(event.title);
  }

  if (event.isModified("date") || event.isNew) {
    event.date = normalizeDate(event.date);
  }

  if (event.isModified("time") || event.isNew) {
    event.time = normalizeTime(event.time);
  }
});

eventSchema.index({ slug: 1 }, { unique: true });

export const Event: Model<IEvent> =
  (models.Event as Model<IEvent>) || model<IEvent>("Event", eventSchema);

