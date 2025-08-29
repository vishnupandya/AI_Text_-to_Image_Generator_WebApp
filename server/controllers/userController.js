import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import razorpay from "razorpay"
import transactionModel from "../models/transactionModel.js";
// ================= REGISTER USER =================
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Missing Details",
      });
    }

    // Check if user already exists
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    // Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Save New User
    const newUser = new userModel({ name, email, password: hashedPassword });
    const user = await newUser.save();

    // Generate JWT Token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(201).json({
      success: true,
      token,
      user: { name: user.name },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ================= LOGIN USER =================
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User does not exist",
      });
    }

    // Compare Password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid Credentials",
      });
    }

    // Generate JWT Token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({
      success: true,
      token : token,
      user: { name: user.name },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ================= USER CREDITS =================
export const userCredits = async (req, res) => {
  try {
    // Middleware se userId le (req.user se)
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Not Authorized",
      });
    }

    // Find User
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      credits: user.creditBalance,
      user: { name: user.name },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


//Razorpay Integration

const razorpayInstance = new razorpay({
    key_id : process.env.RAZORPAY_KEY_ID ,
    key_secret : process.env.RAZORPAY_KEY_SECRET
});


export const paymentRazorpay = async (req, res) => {
  try {
    const {planId} = req.body;
    const userId = req.user?.userId; 

    if (!userId || !planId) {
      return res.status(400).json({
        success: false,
        message: "Missing userId or planId",
      });
    }

    let credits, plan, amount;
    switch (planId) {
      case "Basic": plan = "Basic"; credits = 100; amount = 10; break;
      case "Advanced": plan = "Advanced"; credits = 500; amount = 50; break;
      case "Business": plan = "Business"; credits = 5000; amount = 250; break;
      default:
        return res.status(400).json({ success: false, message: "Plan Not Found" });
    }

    const newTransaction = await transactionModel.create({
      userId, plan, credits, amount, date: Date.now()
    });

    const options = {
      amount: amount * 100,
      currency: process.env.CURRENCY,
      receipt: newTransaction._id.toString(),
    };

    razorpayInstance.orders.create(options, (error, order) => {
      if (error) {
        return res.status(500).json({ success: false, message: error });
      }
      res.status(200).json({ success: true, order });
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


export const verifyRazorpay = async (req, res) => { 
  try {

     const { razorpay_order_id } = req.body;
    const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id);

    if(orderInfo.status === "paid"){
        const transactionData = await transactionModel.findById(orderInfo.receipt);
        if(transactionData.payment){
            return res.status(200).json({success : false , message : "Payment Already Processed"})
     
          }
            const userData = await userModel.findById(transactionData.userId);
    const creditBalance = userData.creditBalance + transactionData.credits;
    await userModel.findByIdAndUpdate(userData._id, { creditBalance });
    await transactionModel.findByIdAndUpdate(transactionData._id, { payment: true });
    res.status(200).json({success : true , message : "Credits Added Successfully", creditBalance });

    }else{
      res.status(400).json({success : false , message : "Payment Not Successful"});
    }
  
  } catch (error) {
      console.log(error);
      res.status(500).json({ success: false, message: error.message });
  }
}