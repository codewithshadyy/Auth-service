import User from "./src/modules/users/user.model.js";

const user = new User({
  email: "TEST@EXAMPLE.COM",
  passwordHash: "example-hash",
  displayName: "Test User"
});

console.log("Normalized email:", user.email);
console.log("Default role:", user.roles);
console.log("Default status:", user.status);

console.log(
  "JSON output:",
  user.toJSON()
);

console.log(
  "Password hash exposed:",
  user.toJSON().passwordHash
);