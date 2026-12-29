export const typeDefs = `#graphql

    scalar Base64


    type Image {
        data: Base64!
        contentType: String!
    }


    type Product {
        id: ID!
        name: String!
        price: Float!
        companyname: String!
        category: String!
        image: Image!
    }


    type User {
        id: ID!
        username: String
        email: String
        phone: String
        address: String
    }


    type CartItem {
        productid: ID!
        quantity: Int!
    }


    type Cart {
        id: ID!
        userid: ID!
        cartitems: [CartItem!]!
    }


    type Order {
        id: ID!
        userid: ID!
        cartitems: [CartItem!]!
        amount: Float
        status: String
        email: String
        phone: String
        address: String
    }


    type PendingUser {
        id: ID!
        email: String
        phone: String
        username: String
        address: String
        createdAt: String
    }


    input ImageInput {
        data: Base64!
        contentType: String!
    }


    input CreateProductInput {
        name: String!
        price: Float!
        companyname: String!
        category: String!
        image: ImageInput!
    }


    input UpdateProductInput {
        name: String
        price: Float
        companyname: String
        category: String
        image: ImageInput
    }


    input CreateUserInput {
        username: String!
        password: String!
        email: String!
        phone: String
        address: String
    }


    input CartItemInput {
        productid: ID!
        quantity: Int!
    }


    input CreateOrderInput {
        userid: ID!
        cartitems: [CartItemInput!]!
        amount: Float!
        status: String
        email: String
        phone: String
        address: String
    }


    type Query {

        products: [Product!]!

        product(id: ID!): Product

        searchProducts(search: String!): [Product!]!

        users: [User!]!

        user(id: ID!): User

        cart(userid: ID!): Cart

        orders(userid: ID): [Order!]!

    }


    type Mutation {

        createProduct(input: CreateProductInput!): Product!

        updateProduct(
            id: ID!
            input: UpdateProductInput!
        ): Product

        deleteProduct(id: ID!): Boolean!

        createUser(input: CreateUserInput!): User!

        updateCart(
            userid: ID!
            cartitems: [CartItemInput!]!
        ): Cart!

        createOrder(input: CreateOrderInput!): Order!

        updateOrderStatus(
            id: ID!
            status: String!
        ): Order

    }
`;