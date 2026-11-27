import { MongoClient } from "mongodb"

const client = new MongoClient(process.env.MONGO_URI || "mongodb://127.0.0.1:27017", {
    serverSelectionTimeoutMS: 5000,
})
export const db = client.db(process.env.MONGO_DB || "AH20232CP1")

export async function conectarDB() {
    await client.connect()
    await db.command({ ping: 1 })
    await db.collection("Usuarios").createIndex({ email: 1 }, { unique: true })
}

export async function cerrarDB() {
    await client.close()
}
