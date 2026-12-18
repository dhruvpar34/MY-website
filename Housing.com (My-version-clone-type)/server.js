// const express = require("express");
// const fs = require("fs");
// const path = require("path");
// const crypto = require("crypto");

// const app = express();
// const PORT = process.env.PORT || 3000;

// const DATA_DIR = path.join(__dirname, "data");
// const USERS_FILE = path.join(DATA_DIR, "users.json");
// const PROPERTIES_FILE = path.join(DATA_DIR, "properties.json");
// const CONTACTS_FILE = path.join(DATA_DIR, "contacts.json");

// app.use(express.json({ limit: "10mb" }));
// app.use(express.urlencoded({ extended: true }));
// app.use(express.static(path.join(__dirname, "public")));

// // Helper: Read & Write JSON safely (super lightweight for older laptops, no heavy DB needed)
// function readJSON(filePath, fallback = []) {
//     try {
//         if (!fs.existsSync(filePath)) {
//             fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2));
//             return fallback;
//         }
//         return JSON.parse(fs.readFileSync(filePath, "utf-8"));
//     } catch (err) {
//         console.error("Error reading", filePath, err);
//         return fallback;
//     }
// }

// function writeJSON(filePath, data) {
//     fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
// }

// // Helper: Password Hashing with built-in Node crypto (zero extra dependencies)
// function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
//     const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
//     return `${salt}:${hash}`;
// }

// function verifyPassword(password, stored) {
//     const [salt, originalHash] = stored.split(":");
//     const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
//     return hash === originalHash;
// }

// // In-memory active session tokens
// const sessions = {};

// function getUserFromToken(req) {
//     const authHeader = req.headers.authorization || "";
//     const token = authHeader.replace("Bearer ", "").trim();
//     if (!token || !sessions[token]) return null;
//     return sessions[token];
// }

// // ================= AUTH API =================

// app.post("/api/signup", (req, res) => {
//     const { name, email, phone, password } = req.body;
//     if (!name || !email || !password) {
//         return res.status(400).json({ error: "Name, email, and password are required." });
//     }
//     const users = readJSON(USERS_FILE, []);
//     const normalizedEmail = email.trim().toLowerCase();

//     if (users.find((u) => u.email === normalizedEmail)) {
//         return res.status(409).json({ error: "An account with this email already exists." });
//     }

//     const newUser = {
//         id: Date.now().toString(),
//         name: name.trim(),
//         email: normalizedEmail,
//         phone: (phone || "").trim(),
//         password: hashPassword(password),
//         createdAt: new Date().toISOString()
//     };

//     users.push(newUser);
//     writeJSON(USERS_FILE, users);

//     const token = crypto.randomBytes(24).toString("hex");
//     const safeUser = { id: newUser.id, name: newUser.name, email: newUser.email, phone: newUser.phone };
//     sessions[token] = safeUser;

//     res.status(201).json({
//         message: "Account created successfully!",
//         token,
//         user: safeUser
//     });
// });

// app.post("/api/login", (req, res) => {
//     const { email, password } = req.body;
//     if (!email || !password) {
//         return res.status(400).json({ error: "Email and password are required." });
//     }
//     const users = readJSON(USERS_FILE, []);
//     const user = users.find((u) => u.email === email.trim().toLowerCase());

//     if (!user || !verifyPassword(password, user.password)) {
//         return res.status(401).json({ error: "Invalid email or password." });
//     }

//     const token = crypto.randomBytes(24).toString("hex");
//     const safeUser = { id: user.id, name: user.name, email: user.email, phone: user.phone };
//     sessions[token] = safeUser;

//     res.json({
//         message: "Login successful!",
//         token,
//         user: safeUser
//     });
// });

// app.get("/api/me", (req, res) => {
//     const user = getUserFromToken(req);
//     if (!user) return res.status(401).json({ error: "Not logged in." });
//     res.json({ user });
// });

// app.post("/api/logout", (req, res) => {
//     const authHeader = req.headers.authorization || "";
//     const token = authHeader.replace("Bearer ", "").trim();
//     if (token) delete sessions[token];
//     res.json({ message: "Logged out." });
// });

// // ================= PROPERTIES API =================

// app.get("/api/properties", (req, res) => {
//     const properties = readJSON(PROPERTIES_FILE, []);
//     const search = (req.query.location || req.query.q || "").toLowerCase().trim();
//     const category = (req.query.category || "").toLowerCase().trim();

//     let filtered = properties;
//     if (category) {
//         filtered = filtered.filter((p) => p.category.toLowerCase() === category);
//     }
//     if (search) {
//         filtered = filtered.filter(
//             (p) =>
//                 p.title.toLowerCase().includes(search) ||
//                 p.location.toLowerCase().includes(search) ||
//                 p.category.toLowerCase().includes(search) ||
//                 (p.type && p.type.toLowerCase().includes(search))
//         );
//     }
//     res.json(filtered);
// });

// app.get("/api/properties/:id", (req, res) => {
//     const properties = readJSON(PROPERTIES_FILE, []);
//     const id = parseInt(req.params.id, 10);
//     const property = properties.find((p) => p.id === id);
//     if (!property) {
//         return res.status(404).json({ error: "Property not found." });
//     }
//     res.json(property);
// });

// app.post("/api/properties", (req, res) => {
//     const {
//         category, title, type, bedrooms, bathrooms,
//         area, price, city, location, address,
//         description, owner, phone, email, imageData
//     } = req.body;

//     if (!category || !title || !price || !city || !location || !owner || !phone) {
//         return res.status(400).json({ error: "Please fill all required property fields." });
//     }

//     const properties = readJSON(PROPERTIES_FILE, []);
//     const nextId = properties.length > 0 ? Math.max(...properties.map((p) => p.id)) + 1 : 0;

//     // Format Indian Rupee display cleanly
//     const numericPrice = Number(price);
//     let formattedPrice = `₹ ${price}`;
//     if (!isNaN(numericPrice)) {
//         if (category === "Rent") {
//             formattedPrice = `₹ ${numericPrice.toLocaleString("en-IN")} / Month`;
//         } else if (numericPrice >= 10000000) {
//             formattedPrice = `₹ ${(numericPrice / 10000000).toFixed(2).replace(/\.00$/, "")} Crore`;
//         } else if (numericPrice >= 100000) {
//             formattedPrice = `₹ ${(numericPrice / 100000).toFixed(2).replace(/\.00$/, "")} Lakh`;
//         } else {
//             formattedPrice = `₹ ${numericPrice.toLocaleString("en-IN")}`;
//         }
//     }

//     // Save uploaded base64 image if provided, otherwise use default house image
//     let imagePath = "images/house1.jpg";
//     if (imageData && imageData.startsWith("data:image/")) {
//         try {
//             const matches = imageData.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
//             if (matches) {
//                 const ext = matches[1] === "jpeg" ? "jpg" : matches[1];
//                 const fileName = `prop_${Date.now()}.${ext}`;
//                 const fullImgPath = path.join(__dirname, "public", "images", fileName);
//                 fs.writeFileSync(fullImgPath, Buffer.from(matches[2], "base64"));
//                 imagePath = `images/${fileName}`;
//             }
//         } catch (e) {
//             console.error("Image save failed, falling back to default:", e);
//         }
//     }

//     const newProperty = {
//         id: nextId,
//         title: title.trim(),
//         category: category.trim(),
//         location: `${location.trim()}, ${city.trim()}`,
//         price: formattedPrice,
//         image: imagePath,
//         bhk: bedrooms || type || "N/A",
//         bathroom: bathrooms || "1",
//         area: `${area} Sq.ft`,
//         status: "Ready to Move",
//         description: (description || "").trim(),
//         type: type || "Apartment",
//         furnishing: "Semi-Furnished",
//         floor: "Ground Floor",
//         facing: "East",
//         parking: "Available",
//         owner: owner.trim(),
//         phone: phone.trim(),
//         email: (email || "").trim(),
//         address: (address || "").trim(),
//         featured: false
//     };

//     properties.push(newProperty);
//     writeJSON(PROPERTIES_FILE, properties);

//     res.status(201).json({
//         message: "Property posted successfully!",
//         property: newProperty
//     });
// });

// // ================= CONTACT API =================

// app.post("/api/contact", (req, res) => {
//     const { name, email, phone, subject, message } = req.body;
//     if (!name || !email || !message) {
//         return res.status(400).json({ error: "Name, email, and message are required." });
//     }
//     const contacts = readJSON(CONTACTS_FILE, []);
//     contacts.push({
//         id: Date.now().toString(),
//         name: name.trim(),
//         email: email.trim(),
//         phone: (phone || "").trim(),
//         subject: (subject || "Property Inquiry").trim(),
//         message: message.trim(),
//         createdAt: new Date().toISOString()
//     });
//     writeJSON(CONTACTS_FILE, contacts);

//     res.status(201).json({ message: "Thank you! Your message has been sent to our team." });
// });

// app.listen(PORT, () => {
//     console.log(`Housing server running at http://localhost:${PORT}`);
// });
const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const PROPERTIES_FILE = path.join(DATA_DIR, "properties.json");
const CONTACTS_FILE = path.join(DATA_DIR, "contacts.json");

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));


function readJSON(filePath, fallback = []) {
    try {
        if (!fs.existsSync(filePath)) {
            fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2));
            return fallback;
        }
        return JSON.parse(fs.readFileSync(filePath, "utf-8"));
    } catch (err) {
        console.error("Error reading", filePath, err);
        return fallback;
    }
}

function writeJSON(filePath, data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
    const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
    return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
    if (!stored || !stored.includes(":")) return false;
    const [salt, originalHash] = stored.split(":");
    const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
    return hash === originalHash;
}

function normalizeRole(role) {
    const allowed = ["visitor", "dealer", "admin"];
    const clean = (role || "").toLowerCase().trim();
    return allowed.includes(clean) ? clean : "visitor";
}

function toSafeUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        age: user.age ?? null,
        gender: user.gender || "",
        role: normalizeRole(user.role),
        favourites: Array.isArray(user.favourites) ? user.favourites : []
    };
}

// In-memory session tokens mapping token -> userId
const sessions = {};

function getAuthenticatedUser(req) {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.replace("Bearer ", "").trim();
    if (!token || !sessions[token]) return null;
    const userId = sessions[token];
    const users = readJSON(USERS_FILE, []);
    return users.find((u) => String(u.id) === String(userId)) || null;
}

// ================= AUTH API =================

app.post("/api/signup", (req, res) => {
    const { name, email, phone, age, gender, role, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ error: "Name, email, and password are required." });
    }

    const users = readJSON(USERS_FILE, []);
    const normalizedEmail = email.trim().toLowerCase();

    if (users.find((u) => u.email === normalizedEmail)) {
        return res.status(409).json({ error: "An account with this email already exists." });
    }

    const newUser = {
        id: Date.now().toString(),
        name: name.trim(),
        email: normalizedEmail,
        phone: (phone || "").trim(),
        age: age !== undefined && age !== "" ? Number(age) : null,
        gender: (gender || "").trim(),
        role: normalizeRole(role),
        favourites: [],
        password: hashPassword(password),
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    writeJSON(USERS_FILE, users);

    const token = crypto.randomBytes(24).toString("hex");
    sessions[token] = newUser.id;

    res.status(201).json({
        message: "Account created successfully!",
        token,
        user: toSafeUser(newUser)
    });
});

app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
    }

    const users = readJSON(USERS_FILE, []);
    const user = users.find((u) => u.email === email.trim().toLowerCase());

    if (!user || !verifyPassword(password, user.password)) {
        return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = crypto.randomBytes(24).toString("hex");
    sessions[token] = user.id;

    res.json({
        message: "Login successful!",
        token,
        user: toSafeUser(user)
    });
});

app.get("/api/me", (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return res.status(401).json({ error: "Not logged in." });
    res.json({ user: toSafeUser(user) });
});

app.post("/api/logout", (req, res) => {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.replace("Bearer ", "").trim();
    if (token) delete sessions[token];
    res.json({ message: "Logged out." });
});

// ================= FAVOURITES API =================

app.get("/api/favourites", (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
        return res.status(401).json({ error: "Please log in first." });
    }
    const favs = Array.isArray(user.favourites) ? user.favourites : [];
    res.json({ favourites: favs });
});

app.post("/api/favourites/toggle", (req, res) => {
    const authUser = getAuthenticatedUser(req);
    if (!authUser) {
        return res.status(401).json({ error: "Please log in first to save favourite properties." });
    }

    const { propertyId, property } = req.body;
    if (propertyId === undefined || propertyId === null || String(propertyId).trim() === "") {
        return res.status(400).json({ error: "propertyId is required." });
    }

    const users = readJSON(USERS_FILE, []);
    const properties = readJSON(PROPERTIES_FILE, []);
    const userIndex = users.findIndex((u) => String(u.id) === String(authUser.id));
    if (userIndex === -1) {
        return res.status(404).json({ error: "User not found." });
    }

    const currentFavs = Array.isArray(users[userIndex].favourites) ? users[userIndex].favourites : [];
    const targetId = String(propertyId);
    const exists = currentFavs.some((item) => String(item.id) === targetId);

    let updatedFavs;
    let isFav;

    if (exists) {
        updatedFavs = currentFavs.filter((item) => String(item.id) !== targetId);
        isFav = false;
    } else {
        const matchedProp = properties.find((p) => String(p.id) === targetId);
        const entry = matchedProp
            ? { ...matchedProp, fav: true }
            : {
                id: targetId,
                title: property?.title || "Property",
                location: property?.location || "",
                price: property?.price || "",
                image: property?.image || "images/house1.jpg",
                fav: true
            };
        updatedFavs = [...currentFavs, entry];
        isFav = true;
    }

    users[userIndex].favourites = updatedFavs;
    writeJSON(USERS_FILE, users);

    res.json({
        fav: isFav,
        favourites: updatedFavs
    });
});

// ================= PROPERTIES API =================

app.get("/api/properties", (req, res) => {
    const properties = readJSON(PROPERTIES_FILE, []);
    const search = (req.query.location || req.query.q || "").toLowerCase().trim();
    const category = (req.query.category || "").toLowerCase().trim();

    let filtered = properties;
    if (category) {
        filtered = filtered.filter((p) => p.category.toLowerCase() === category);
    }
    if (search) {
        filtered = filtered.filter(
            (p) =>
                p.title.toLowerCase().includes(search) ||
                p.location.toLowerCase().includes(search) ||
                p.category.toLowerCase().includes(search) ||
                (p.type && p.type.toLowerCase().includes(search))
        );
    }
    res.json(filtered);
});

app.get("/api/properties/:id", (req, res) => {
    const properties = readJSON(PROPERTIES_FILE, []);
    const id = parseInt(req.params.id, 10);
    const property = properties.find((p) => p.id === id);
    if (!property) {
        return res.status(404).json({ error: "Property not found." });
    }
    res.json(property);
});

app.post("/api/properties", (req, res) => {
    const {
        category, title, type, bedrooms, bathrooms,
        area, price, city, location, address,
        description, owner, phone, email, imageData
    } = req.body;

    if (!category || !title || !price || !city || !location || !owner || !phone) {
        return res.status(400).json({ error: "Please fill all required property fields." });
    }

    const properties = readJSON(PROPERTIES_FILE, []);
    const nextId = properties.length > 0 ? Math.max(...properties.map((p) => p.id)) + 1 : 0;

    const numericPrice = Number(price);
    let formattedPrice = `₹ ${price}`;
    if (!isNaN(numericPrice)) {
        if (category === "Rent") {
            formattedPrice = `₹ ${numericPrice.toLocaleString("en-IN")} / Month`;
        } else if (numericPrice >= 10000000) {
            formattedPrice = `₹ ${(numericPrice / 10000000).toFixed(2).replace(/\.00$/, "")} Crore`;
        } else if (numericPrice >= 100000) {
            formattedPrice = `₹ ${(numericPrice / 100000).toFixed(2).replace(/\.00$/, "")} Lakh`;
        } else {
            formattedPrice = `₹ ${numericPrice.toLocaleString("en-IN")}`;
        }
    }

    let imagePath = "images/house1.jpg";
    if (imageData && imageData.startsWith("data:image/")) {
        try {
            const matches = imageData.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
            if (matches) {
                const ext = matches[1] === "jpeg" ? "jpg" : matches[1];
                const fileName = `prop_${Date.now()}.${ext}`;
                const imgDir = path.join(__dirname, "public", "images");
                if (!fs.existsSync(imgDir)) fs.mkdirSync(imgDir, { recursive: true });
                fs.writeFileSync(path.join(imgDir, fileName), Buffer.from(matches[2], "base64"));
                imagePath = `images/${fileName}`;
            }
        } catch (e) {
            console.error("Image save failed, falling back to default:", e);
        }
    }

    const newProperty = {
        id: nextId,
        title: title.trim(),
        category: category.trim(),
        location: `${location.trim()}, ${city.trim()}`,
        price: formattedPrice,
        image: imagePath,
        bhk: bedrooms || type || "N/A",
        bathroom: bathrooms || "1",
        area: `${area} Sq.ft`,
        status: "Ready to Move",
        description: (description || "").trim(),
        type: type || "Apartment",
        furnishing: "Semi-Furnished",
        floor: "Ground Floor",
        facing: "East",
        parking: "Available",
        owner: owner.trim(),
        phone: phone.trim(),
        email: (email || "").trim().toLowerCase(),
        address: (address || "").trim(),
        featured: false
    };

    properties.push(newProperty);
    writeJSON(PROPERTIES_FILE, properties);

    res.status(201).json({
        message: "Property posted successfully!",
        property: newProperty
    });
});

app.delete("/api/properties/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    const properties = readJSON(PROPERTIES_FILE, []);
    const index = properties.findIndex((p) => p.id === id);

    if (index === -1) {
        return res.status(404).json({ error: "Property not found." });
    }

    properties.splice(index, 1);
    writeJSON(PROPERTIES_FILE, properties);

    res.json({ message: "Property deleted successfully." });
});

// ================= CONTACT API =================

app.post("/api/contact", (req, res) => {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) {
        return res.status(400).json({ error: "Name, email, and message are required." });
    }
    const contacts = readJSON(CONTACTS_FILE, []);
    contacts.push({
        id: Date.now().toString(),
        name: name.trim(),
        email: email.trim(),
        phone: (phone || "").trim(),
        subject: (subject || "Property Inquiry").trim(),
        message: message.trim(),
        createdAt: new Date().toISOString()
    });
    writeJSON(CONTACTS_FILE, contacts);

    res.status(201).json({ message: "Thank you! Your message has been sent to our team." });
});

app.listen(PORT, () => {
    console.log(`Housing server running at http://localhost:${PORT}`);
});
// ```[cite: 15]

// Make sure `favourites.html`, `favourites.css`, and `favourites.js` are placed inside your `public/` folder (where Express serves static files via `app.use(express.static(path.join(__dirname, "public")))`), and update the profile menu favourite link to `href="favourites.html"`[cite: 15].