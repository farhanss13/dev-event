import { HydratedDocument, Model, Schema, Types, model, models } from "mongoose";

import { Event } from "./event.model";

export interface IBooking {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

type BookingDocument = HydratedDocument<IBooking>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const bookingSchema = new Schema<IBooking>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      validate: {
        validator: (value: string) => EMAIL_PATTERN.test(value),
        message: "email must be a valid email address.",
      },
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.pre("save", async function () {
  const booking = this as BookingDocument;

  booking.email = booking.email.trim().toLowerCase();

  if (!EMAIL_PATTERN.test(booking.email)) {
    throw new Error("email must be a valid email address.");
  }

  // Ensure each booking references an existing event.
  if (booking.isModified("eventId") || booking.isNew) {
    const eventExists = await Event.exists({ _id: booking.eventId });

    if (!eventExists) {
      throw new Error("eventId must reference an existing Event.");
    }
  }
});

bookingSchema.index({ eventId: 1 });

export const Booking: Model<IBooking> =
  (models.Booking as Model<IBooking>) || model<IBooking>("Booking", bookingSchema);

