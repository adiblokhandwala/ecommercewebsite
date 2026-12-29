import mongoose from "mongoose";
import Product, {
    User,
    Cart,
    Order
} from "./schema.js";

import { GraphQLScalarType, Kind } from "graphql";


const Base64Scalar = new GraphQLScalarType({
    name: "Base64",

    serialize(value) {
        if (Buffer.isBuffer(value)) {
            return value.toString("base64");
        }

        if (typeof value === "string") {
            return value;
        }

        return Buffer.from(value).toString("base64");
    },

    parseValue(value) {
        return Buffer.from(value, "base64");
    },

    parseLiteral(ast) {
        if (ast.kind === Kind.STRING) {
            return Buffer.from(ast.value, "base64");
        }

        return null;
    }
});


export const resolvers = {

    Base64: Base64Scalar,


    Query: {

        products: async () => {
            return await Product.find();
        },


        product: async (_, { id }) => {

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return null;
            }

            return await Product.findById(id);
        },


        searchProducts: async (_, { search }) => {

            return await Product.find({
                $text: {
                    $search: search
                }
            });
        },


        users: async () => {
            return await User.find();
        },


        user: async (_, { id }) => {

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return null;
            }

            return await User.findById(id);
        },


        cart: async (_, { userid }) => {
            return await Cart.findOne({ userid });
        },


        orders: async (_, { userid }) => {

            if (userid) {
                return await Order.find({ userid });
            }

            return await Order.find();
        }
    },


    Mutation: {

        createProduct: async (_, { input }) => {

            const product = new Product({
                name: input.name,
                price: input.price,
                companyname: input.companyname,
                category: input.category,

                image: {
                    data: input.image.data,
                    contentType: input.image.contentType
                }
            });

            return await product.save();
        },


        updateProduct: async (_, { id, input }) => {

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return null;
            }

            const updateData = {
                ...input
            };

            if (input.image) {
                updateData.image = {
                    data: input.image.data,
                    contentType: input.image.contentType
                };
            }

            return await Product.findByIdAndUpdate(
                id,
                updateData,
                {
                    new: true,
                    runValidators: true
                }
            );
        },


        deleteProduct: async (_, { id }) => {

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return false;
            }

            const result = await Product.findByIdAndDelete(id);

            return result !== null;
        },


        createUser: async (_, { input }) => {

            const user = new User({
                username: input.username,
                password: input.password,
                email: input.email,
                phone: input.phone,
                address: input.address
            });

            return await user.save();
        },


        updateCart: async (_, { userid, cartitems }) => {

            return await Cart.findOneAndUpdate(
                { userid },

                {
                    userid,
                    cartitems
                },

                {
                    new: true,
                    upsert: true
                }
            );
        },


        createOrder: async (_, { input }) => {

            const order = new Order({
                userid: input.userid,
                cartitems: input.cartitems,
                amount: input.amount,
                status: input.status || "pending",
                email: input.email,
                phone: input.phone,
                address: input.address
            });

            return await order.save();
        },


        updateOrderStatus: async (_, { id, status }) => {

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return null;
            }

            return await Order.findByIdAndUpdate(
                id,
                { status },
                { new: true }
            );
        }
    },


    Product: {

        id: (product) => product._id.toString()
    },


    User: {

        id: (user) => user._id.toString()
    },


    Cart: {

        id: (cart) => cart._id.toString()
    },


    Order: {

        id: (order) => order._id.toString()
    }
};