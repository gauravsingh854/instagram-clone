import mongoose from "mongoose"

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 5000
        })
        console.log("✓ MongoDB connected successfully")

    } catch (error) {
    console.error("✗ MongoDB Error:", error.message);
    }
}
export default connectDB;