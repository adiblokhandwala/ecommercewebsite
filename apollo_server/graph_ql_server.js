import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";

import { typeDefs } from "./graph_ql_schema.js";
import { resolvers } from "./graph_ql_resolvers.js";


const app = express();


const apolloServer = new ApolloServer({
    typeDefs,
    resolvers
});


await mongoose.connect(
    process.env.MONGO_URI,
    {
        family: 4
    }
);

console.log("Connected to MongoDB");


await apolloServer.start();


// Normal Express middleware
app.use(cors());
app.use(express.json());


// GraphQL endpoint
app.use(
    "/graphql",

    expressMiddleware(apolloServer)
);


app.listen(4000, () => {
    console.log("Server running on port 4000");
    console.log("GraphQL: http://localhost:4000/graphql");
});