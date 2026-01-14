This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Environment Variables

To run this project, you will need to add the following environment variables to your `.env` file:

- `NEXT_PUBLIC_CLIENT_CONFIGURATIONS`: Contains client configurations with environment details, keys, and credentials in JSON format.
- `NEXT_PUBLIC_AWS_SECRET`: Contains AWS credentials in JSON format.
- `NEXT_PUBLIC_ENCRYPTED_TOKEN`: The encrypted token used for authentication.
- `AUTH_USERNAME`: Username for basic authentication.
- `AUTH_PASSWORD`: Password for basic authentication.
- `NEXT_PUBLIC_CLIENT_IDENTITY_KEY`: Client identity key (optional).

### Example `.env` file

```plaintext
NEXT_PUBLIC_CLIENT_CONFIGURATIONS='{"clients":[{"name":"ClientName","environments":[{"name":"dev","childDomain":"https://example.com","urlConfig":{"url":"https://example.com","pathPrefix":"","tokenParam":"ssoToken"},"keyEncryptionAlgorithm":"RSA-OAEP-256","contentEncryptionAlgorithm":"A256GCM","signAlgorithm":"HS256","clientId":"YOUR_CLIENT_ID","clientSecret":"YOUR_CLIENT_SECRET","sharedSecret":"YOUR_SHARED_SECRET","expiredTime":"30m","keys":{"sig":{"publicKey":"-----BEGIN PUBLIC KEY-----\nYOUR_PUBLIC_KEY_HERE\n-----END PUBLIC KEY-----\n"},"enc":{"publicKey":"-----BEGIN PUBLIC KEY-----\nYOUR_PUBLIC_KEY_HERE\n-----END PUBLIC KEY-----\n"}}}]}]}'
NEXT_PUBLIC_AWS_SECRET='{"keys":{"enc":{"privateKey":"-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"}}}'
NEXT_PUBLIC_ENCRYPTED_TOKEN='YOUR_ENCRYPTED_TOKEN_HERE'
AUTH_USERNAME='admin'
AUTH_PASSWORD='admin'
NEXT_PUBLIC_CLIENT_IDENTITY_KEY=''
```This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
