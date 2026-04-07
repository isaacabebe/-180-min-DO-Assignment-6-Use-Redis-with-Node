// Query1.js
// How many tweets are there?
// Initialize tweetCount to 0, loop through all tweets and INCR,
// then GET and print the final count.

const { createClient } = require("redis")
const { MongoClient } = require("mongodb")

const mongoClient = new MongoClient("mongodb://localhost:27017")
const redisClient = createClient({ url: "redis://127.0.0.1:6379" })

async function main() {
  await mongoClient.connect()
  await redisClient.connect()

  const tweets = mongoClient.db("ieeevisTweets").collection("tweet")

  // initialize counter to 0
  await redisClient.set("tweetCount", 0)

  // loop through every tweet and increment
  const cursor = tweets.find({})
  for await (const tweet of cursor) {
    await redisClient.incr("tweetCount")
  }

  // get the final value and print it
  const count = await redisClient.get("tweetCount")
  console.log(`There were ${count} tweets`)

  await mongoClient.close()
  await redisClient.disconnect()
}

main()
