import type { ComponentType } from 'react'
import { createBrowserRouter, redirect } from 'react-router'
import { AppLayout, EntryRedirect, GuestOnly } from './guards'
import { RootLayout } from './root-layout'
import { NotFound, RouteError } from './route-error'

type PageModule = Record<string, unknown>

/** Route-level code splitting: each screen ships in its own chunk. */
function page(load: () => Promise<PageModule>, name: string) {
  return async () => {
    const mod = await load()
    return { Component: mod[name] as ComponentType }
  }
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <EntryRedirect /> },
      {
        element: <GuestOnly />,
        children: [
          { path: 'welcome', lazy: page(() => import('@/features/onboarding/welcome-page'), 'WelcomePage') },
          { path: 'login', lazy: page(() => import('@/features/onboarding/login-page'), 'LoginPage') },
        ],
      },
      {
        path: 'app',
        element: <AppLayout />,
        children: [
          { index: true, element: <EntryRedirect /> },
          // Home
          { path: 'home', lazy: page(() => import('@/features/home/home-page'), 'HomePage') },
          { path: 'notifications', lazy: page(() => import('@/features/notifications/notifications-page'), 'NotificationsPage') },
          // Team
          { path: 'team', lazy: page(() => import('@/features/team/team-page'), 'TeamPage') },
          { path: 'team/tree', lazy: page(() => import('@/features/team/tree-page'), 'TreePage') },
          { path: 'team/members/:memberId', lazy: page(() => import('@/features/team/member-page'), 'MemberPage') },
          { path: 'team/join', lazy: page(() => import('@/features/team/join-page'), 'JoinPage') },
          { path: 'rank', lazy: page(() => import('@/features/team/rank-page'), 'RankPage') },
          // My Commission tab. The e-wallet is not used: payouts go straight to the bank.
          { path: 'commission', lazy: page(() => import('@/features/commission/commission-page'), 'CommissionPage') },
          // Old links (e-wallet, charted earnings) land on the commission pages.
          { path: 'wallet/*', loader: () => redirect('/app/commission') },
          { path: 'earnings', loader: () => redirect('/app/commission/ledger') },
          // My Commission (portal reports)
          { path: 'commission/ledger', lazy: page(() => import('@/features/commission/ledger-page'), 'CommissionLedgerPage') },
          { path: 'commission/ledger/:payoutId', lazy: page(() => import('@/features/commission/statement-page'), 'PayoutStatementPage') },
          { path: 'commission/tds', lazy: page(() => import('@/features/commission/tds-page'), 'TdsDetailsPage') },
          { path: 'commission/offers', lazy: page(() => import('@/features/commission/offers-page'), 'SchemesOffersPage') },
          { path: 'commission/matching', lazy: page(() => import('@/features/commission/matching-page'), 'MatchingBonusPage') },
          { path: 'commission/funds', lazy: page(() => import('@/features/commission/funds-page'), 'FundQualificationPage') },
          { path: 'commission/carry-forward', lazy: page(() => import('@/features/commission/carry-forward-page'), 'CarryForwardPage') },
          // Shop
          { path: 'shop', lazy: page(() => import('@/features/shop/shop-page'), 'ShopPage') },
          { path: 'shop/:productId', lazy: page(() => import('@/features/shop/product-page'), 'ProductPage') },
          { path: 'cart', lazy: page(() => import('@/features/shop/cart-page'), 'CartPage') },
          { path: 'checkout', lazy: page(() => import('@/features/shop/checkout-page'), 'CheckoutPage') },
          { path: 'orders', lazy: page(() => import('@/features/shop/orders-page'), 'OrdersPage') },
          { path: 'orders/:orderId', lazy: page(() => import('@/features/shop/order-page'), 'OrderPage') },
          // Account
          { path: 'account', lazy: page(() => import('@/features/account/account-page'), 'AccountPage') },
          { path: 'account/profile', lazy: page(() => import('@/features/account/profile-page'), 'ProfilePage') },
          { path: 'account/id-card', lazy: page(() => import('@/features/account/id-card-page'), 'IdCardPage') },
          { path: 'account/kyc', lazy: page(() => import('@/features/account/kyc-page'), 'KycPage') },
          { path: 'account/bank', lazy: page(() => import('@/features/account/bank-page'), 'BankPage') },
          { path: 'account/nominee', lazy: page(() => import('@/features/account/nominee-page'), 'NomineePage') },
          { path: 'account/language', lazy: page(() => import('@/features/account/language-page'), 'LanguagePage') },
          { path: 'upgrade', lazy: page(() => import('@/features/account/upgrade-page'), 'UpgradePage') },
          { path: 'account/support', lazy: page(() => import('@/features/account/support-page'), 'SupportPage') },
          { path: 'account/support/new', lazy: page(() => import('@/features/account/new-ticket-page'), 'NewTicketPage') },
          { path: 'account/support/:ticketId', lazy: page(() => import('@/features/account/ticket-page'), 'TicketPage') },
          { path: 'account/news', lazy: page(() => import('@/features/account/news-page'), 'NewsPage') },
          { path: 'account/password', lazy: page(() => import('@/features/account/password-page'), 'PasswordPage') },
          { path: 'invoices', lazy: page(() => import('@/features/invoice/invoices-page'), 'InvoicesPage') },
          { path: 'invoices/:orderId', lazy: page(() => import('@/features/invoice/invoice-page'), 'InvoicePage') },
          { path: 'team/generation', lazy: page(() => import('@/features/team/generation-page'), 'GenerationPage') },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
])
