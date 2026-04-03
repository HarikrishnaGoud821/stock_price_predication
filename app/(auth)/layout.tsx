import type { ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export const metadata = {
  title: 'Authentication | Stock App',
  description: 'Sign in or sign up to manage your stock portfolio',
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <main className="min-h-screen flex flex-col bg-gray-900">
        {/* Top Header with Logo */}
        <div className="w-full p-6 lg:p-8 border-b border-gray-800">
          <Link href="/" className="block text-center">
            <h1 style={{ fontFamily: 'Arial', fontWeight: 'bold', fontSize: '40px', color: '#FFD700' }}>
              STOCKVISOR-AI
            </h1>
          </Link>
        </div>

        {/* Main Content */}
        <div className="flex flex-1 w-full">
          {/* Left Section - Form */}
          <section className="w-full md:w-1/3 flex items-start justify-center p-6 lg:p-12">
            <div className="w-full max-w-md">
              {children}
            </div>
          </section>

          {/* Right Section - Testimonial & Image */}
          <section className="hidden md:flex md:w-2/3 flex-col bg-gradient-to-br from-gray-800 to-gray-900">

  {/* TOP - INFO */}
  <div className="w-full h-[30%] flex flex-col justify-center px-8"><br></br><br></br>
    <blockquote className="text-lg lg:text-xl text-gray-300 italic leading-relaxed">
                <h1>"StockVisor-AI is an advanced stock market analysis and prediction platform designed for modern investors.It leverages artificial intelligence to provide accurate insights and trend forecasting.Users can track real-time stock data and monitor market movements بسهولة.The platform helps investors make smarter and more confident financial decisions.It offers intelligent alerts to notify users about important market changes.With an interactive dashboard, users can visualize stock performance clearly.The system simplifies complex financial data into easy-to-understand insights.It is suitable for both beginners and experienced traders.StockVisor-AI aims to empower retail investors with powerful analytical tools.</h1><br></br>
              </blockquote><br></br><br></br>
              <div className="flex items-center justify-between w-full pr-6">
                <div>
                  <cite className="text-sm font-semibold text-yellow-400 block">
                    - S.H.H - (Sandeep, Harikrishna, Hasika)
                  </cite>
                  <p className="text-xs text-gray-500 mt-1">Retail Investors</p>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Image 
                      src="/assets/icons/star.svg" 
                      alt="Star" 
                      key={star} 
                      width={20} 
                      height={20} 
                      className="w-5 h-5"
                    />
                  ))}
                </div>
              </div>
            </div>
            

            <div className="w-full h-[70%] p-20 relative">
              <center><Image 
                src="/assets/images/dashboard.png" 
                alt="Dashboard Preview" 
                width={1440} 
                height={150} 
                className="max-w-lg w-full rounded-lg shadow-2xl"
              />
              </center>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}