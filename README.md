# EcoClassify – Frontend

EcoClassify is an AI-powered waste classification frontend built with **Next.js 13 (App Router)**. It provides a responsive UI where users can upload waste images and receive real-time classification results (glass, paper, cardboard, plastic, metal, or trash), along with proper disposal guidance.

---

## 🚀 Features

- Built with Next.js 13 (App Router + TypeScript)
- Responsive UI with Tailwind CSS
- Real-time classification results from backend AI model
- Dark/Light mode using `next-themes`
- Drag-and-drop file upload support
- Easy integration with Ngrok for local backend testing

---

## 📦 Tech Stack

- **Next.js 13** – React framework
- **Tailwind CSS** – Styling
- **next-themes** – Theme management
- **Shadcn/UI** – Reusable components

---

## ⚙️ Setup & Installation

### 1. Clone the repository

```bash
git clone https://github.com/your-username/ecoclassify-frontend.git
cd ecoclassify-frontend
```

### 2. Install dependencies

```bash
npm install
# or
yarn install
```

### 3. Configure environment variables

Create a .env.local file in the root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000 # backend API or ngrok URL
```

### 4. Run development server

```bash
npm run dev
# or
yarn dev
```

## 🔮 Future Improvements

- Multi-language support
- Integration with smart bins
- User history & analytics dashboard
- Offline-first support
