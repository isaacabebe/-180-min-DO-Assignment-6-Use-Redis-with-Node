// Query2.js
// Compute the total number of favorites across all tweets.
// Initialize favoritesSum to 0, loop through tweets and INCRBY each favorite_count,
// then GET and print the total.

const { createClient } = require("redis")
const { MongoClient } = require("mongodb")

const mongoClient = new MongoClient("mongodb://localhost:27017")
const redisClient = createClient({ url: "redis://127.0.0.1:6379" })

async function main() {
  await mongoClient.connect()
  await redisClient.connect()

  const tweets = mongoClient.db("ieeevisTweets").collection("tweet")

  // initialize sum to 0
  await redisClient.set("favoritesSum", 0)

  // loop through every tweet and add its favorite_count to the sum
  const cursor = tweets.find({})
  for await (const tweet of cursor) {
    await redisClient.incrBy("favoritesSum", tweet.favorite_count || 0)
  }

  // get the final value and print it
  const sum = await redisClient.get("favoritesSum")
  console.log(`Total favorites: ${sum}`)

  await mongoClient.close()
  await redisClient.disconnect()
}

main()
