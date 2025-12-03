import ProductModel from "../app/Models/ProductModel.js";
import ProductImageModel from "../app/Models/ProductImageModel.js";
import UserModel from "../app/Models/UserModel.js";
import CartModel from "../app/Models/CartModel.js";
import LineItemModel from "../app/Models/LineItemModel.js";

export default () => {
    // Relação: Produto tem várias imagens
    ProductModel.hasMany(ProductImageModel, {
        foreignKey: "product_id",
        as: "images",
    });

    ProductImageModel.belongsTo(ProductModel, {
        foreignKey: "product_id",
        as: "product",
    });

    // Relação: Carrinho pertence a um usuário
    CartModel.belongsTo(UserModel, {
        foreignKey: "user_id",
        as: "user",
    });

    UserModel.hasMany(CartModel, {
        foreignKey: "user_id",
        as: "carts",
    });

    // Relação: LineItem pertence a um carrinho
    LineItemModel.belongsTo(CartModel, {
        foreignKey: "cart_id",
        as: "cart",
    });

    CartModel.hasMany(LineItemModel, {
        foreignKey: "cart_id",
        as: "lineItems",
    });

    // Relação: LineItem pertence a um produto
    LineItemModel.belongsTo(ProductModel, {
        foreignKey: "product_id",
        as: "product",
    });

    ProductModel.hasMany(LineItemModel, {
        foreignKey: "product_id",
        as: "lineItems",
    });
}