// Query4.js
// Create a leaderboard of the top 10 users with the most tweets.
// Use a Sorted Set called leaderboard — ZINCRBY increments a user's score
// by 1 each time they appear, so the score = their tweet count.

const { createClient } = require("redis")
const { MongoClient } = require("mongodb")

const mongoClient = new MongoClient("mongodb://localhost:27017")
const redisClient = createClient({ url: "redis://127.0.0.1:6379" })

async function main() {
  await mongoClient.connect()
  await redisClient.connect()

  const tweets = mongoClient.db("ieeevisTweets").collection("tweet")

  // for each tweet, increment that user's score by 1 in the sorted set
  const cursor = tweets.find({})
  for await (const tweet of cursor) {
    await redisClient.zIncrBy("leaderboard", 1, tweet.user.screen_name)
  }

  // get top 10 in descending order (highest tweet count first)
  const top10 = await redisClient.zRange("leaderboard", 0, 9, { REV: true })
  console.log("Top 10 users by tweet count:", top10)

  await mongoClient.close()
  await redisClient.disconnect()
}

main()
