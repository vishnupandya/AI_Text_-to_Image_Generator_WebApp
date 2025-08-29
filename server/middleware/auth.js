import jwt from "jsonwebtoken";

const userAuth = async (req, res, next) => {
  try {
    // Token nikal
    let token = req.headers.authorization || req.headers.token;

    if (!token) {
        console.log("First Phase")
      return res.status(401).json({
        success: false,
        message: "Not Authorized, Login Again",
      });
    }

    // Agar 'Bearer ' ke sath hai to split kar
    if (token.startsWith("Bearer ")) {
      token = token.split(" ")[1];
    }

    // Verify token
    const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);

    if (tokenDecode.id) {
      req.user = { userId: tokenDecode.id }; // yahi use hoga baad me
      next();
    } else {
        console.log("Second Phase")
      return res.status(401).json({
        success: false,
        message: "Not Authorized, Login Again",
      });
    }
  } catch (error) {
    console.log(error);
    res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

export default userAuth;
