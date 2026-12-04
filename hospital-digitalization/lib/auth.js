import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
const key=()=>new TextEncoder().encode(process.env.JWT_SECRET||"development-secret-change-me");
export async function createToken(user){return new SignJWT({id:user.id,role:user.role,email:user.email,username:user.username,doctor_poli_id:user.doctor_poli_id||null}).setProtectedHeader({alg:"HS256"}).setIssuedAt().setExpirationTime("7d").sign(key());}
export async function currentUser(){const c=await cookies();const token=c.get("hospital_token")?.value;if(!token)return null;try{const {payload}=await jwtVerify(token,key());return payload;}catch{return null;}}
export async function requireRole(roles){const user=await currentUser();if(!user)throw Object.assign(new Error("Silakan login"),{status:401});if(!roles.includes(user.role))throw Object.assign(new Error("Akses ditolak"),{status:403});return user;}