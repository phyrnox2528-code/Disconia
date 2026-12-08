import mongoose from "mongoose";

const clientSchema = new mongoose.Schema(
    {
        name: {type: String, required: true, trim: true},
        email: {type: String, required: true, trim: true, lowercase: true},
        phone: {type: String, trim: true, default: ""},
        address: {type: String,trim: true, default: ""}
    },
    {timestamps: true}
);

export const Client = mongoose.model("Client", clientSchema);