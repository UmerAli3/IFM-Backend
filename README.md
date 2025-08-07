# IFM-BACKEND

---

## 🚀 Features

- RESTful API built with **Node.js**
- Database integration with **Prisma ORM**
- Secure authentication via JWT
- Dockerized for portability
- CI/CD using **Jenkins + Docker + Kubernetes**
- Production-ready deployment manifests

---

## 🧱 Tech Stack

- **Node.js**
- **Express.js**
- **Prisma + PostgreSQL**
- **JWT Authentication**
- **Docker**
- **Kubernetes**
- **Jenkins (CI/CD)**

---


## ⚙️ Setup & Run Locally

### 1. Clone the Repo

```bash
git clone https://github.com/UmerAli3/IFM-BACKEND.git
cd IFM-BACKEND
```

### 2. Add Environment Variables

Create a `.env` file:

```env
DATABASE_URL="mysql://username:password@localhost:5432/yourdb?schema=public"
JWT_SECRET=your_jwt_secret
PORT=3000
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Database Migration

```bash
npx prisma db push
```

### 5. Start the Server

```bash
npm run start
```

---

## 🐳 Docker Support

### Build and Run Container

```bash
docker build -t ifm-backend .
docker run --env-file .env -p 3000:3000 ifm-backend
```

---

## 🚀 CI/CD with Jenkins + Kubernetes

- Jenkinsfile handles:
  - Docker image build
  - Prisma DB push
  - Push to DockerHub
  - Apply Kubernetes manifests

### Prerequisites

- Jenkins running locally or in Docker
- Docker installed
- Access to Kubernetes cluster (e.g., via Docker Desktop)
- Credentials:
  - DockerHub (`dockerhub-credentials`)
  - Kubeconfig file (`kubeconfig`)

---

## 🛠️ Kubernetes Deployment

```bash
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
```

Access the service via `localhost:<NodePort>`

---

## 👨‍💻 Author

**Muhammad Umer Ali**  
[LinkedIn](https://www.linkedin.com/in/umer-ali3/) · [GitHub](https://github.com/UmerAli3)

---

## 📄 License

This project is licensed under the MIT License.
