import z,{email} from "zod";

export const loginGuestSchema=z.object({
email:z.email().nonempty("Provide email!").trim(),
password:z.string().nonempty("Provide Password!").min(3,{message:"Password Must Be At Least 3 Characters Long."}).max(10,{message:"Password Can Only 10 Characters Long."})
});

export const signupGuestSchema=loginGuestSchema.extend({
name:z.string().trim().max(50,{message:"Name Can Only 10 Characters Long."}),
});

export const verifyEmailSchema=z.object({
    token:z.string().trim().length(8),
    email:z.email(),
});