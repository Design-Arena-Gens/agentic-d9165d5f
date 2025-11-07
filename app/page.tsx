'use client'

import { useState, useMemo } from 'react'
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

interface Transaction {
  id: string
  description: string
  amount: number
  category: string
  type: 'income' | 'expense'
  date: string
}

const CATEGORY_ICONS: Record<string, string> = {
  Food: '🍔',
  Transport: '🚗',
  Shopping: '🛍️',
  Entertainment: '🎮',
  Bills: '💡',
  Health: '🏥',
  Salary: '💰',
  Freelance: '💼',
  Investment: '📈',
  Other: '📦'
}

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#fef3c7',
  Transport: '#dbeafe',
  Shopping: '#fce7f3',
  Entertainment: '#e9d5ff',
  Bills: '#fee2e2',
  Health: '#d1fae5',
  Salary: '#d1fae5',
  Freelance: '#dbeafe',
  Investment: '#fef3c7',
  Other: '#e5e7eb'
}

const CHART_COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a']

export default function ExpenseDashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: '1', description: 'Grocery Shopping', amount: 125.50, category: 'Food', type: 'expense', date: '2025-11-06' },
    { id: '2', description: 'Salary Deposit', amount: 3500.00, category: 'Salary', type: 'income', date: '2025-11-05' },
    { id: '3', description: 'Gas Station', amount: 45.00, category: 'Transport', type: 'expense', date: '2025-11-05' },
    { id: '4', description: 'Netflix Subscription', amount: 15.99, category: 'Entertainment', type: 'expense', date: '2025-11-04' },
    { id: '5', description: 'Electricity Bill', amount: 89.00, category: 'Bills', type: 'expense', date: '2025-11-03' },
    { id: '6', description: 'Freelance Project', amount: 800.00, category: 'Freelance', type: 'income', date: '2025-11-02' },
    { id: '7', description: 'Restaurant Dinner', amount: 67.50, category: 'Food', type: 'expense', date: '2025-11-01' },
    { id: '8', description: 'New Shoes', amount: 89.99, category: 'Shopping', type: 'expense', date: '2025-10-31' },
  ])

  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: 'Food',
    type: 'expense' as 'income' | 'expense',
    date: new Date().toISOString().split('T')[0]
  })

  const stats = useMemo(() => {
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
    const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
    const balance = totalIncome - totalExpenses

    return {
      totalIncome,
      totalExpenses,
      balance,
      transactionCount: transactions.length
    }
  }, [transactions])

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - i))
      return date.toISOString().split('T')[0]
    })

    return last7Days.map(date => {
      const dayTransactions = transactions.filter(t => t.date === date)
      const income = dayTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
      const expenses = dayTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)

      return {
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        income,
        expenses
      }
    })
  }, [transactions])

  const categoryData = useMemo(() => {
    const expensesByCategory = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount
        return acc
      }, {} as Record<string, number>)

    return Object.entries(expensesByCategory)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
  }, [transactions])

  const pieChartData = useMemo(() => {
    return categoryData.map(item => ({
      name: item.category,
      value: item.amount
    }))
  }, [categoryData])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      description: formData.description,
      amount: parseFloat(formData.amount),
      category: formData.category,
      type: formData.type,
      date: formData.date
    }
    setTransactions([newTransaction, ...transactions])
    setFormData({
      description: '',
      amount: '',
      category: 'Food',
      type: 'expense',
      date: new Date().toISOString().split('T')[0]
    })
    setShowForm(false)
  }

  const maxCategoryAmount = Math.max(...categoryData.map(c => c.amount))

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Expense Dashboard</h1>
        <p>Track your income and expenses efficiently</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Total Income</span>
            <div className="stat-card-icon icon-income">💰</div>
          </div>
          <div className="stat-card-value">${stats.totalIncome.toFixed(2)}</div>
          <div className="stat-card-change change-positive">
            <span>↑</span>
            <span>12.5% from last month</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Total Expenses</span>
            <div className="stat-card-icon icon-expenses">💸</div>
          </div>
          <div className="stat-card-value">${stats.totalExpenses.toFixed(2)}</div>
          <div className="stat-card-change change-negative">
            <span>↑</span>
            <span>8.3% from last month</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Balance</span>
            <div className="stat-card-icon icon-balance">💵</div>
          </div>
          <div className="stat-card-value">${stats.balance.toFixed(2)}</div>
          <div className={`stat-card-change ${stats.balance >= 0 ? 'change-positive' : 'change-negative'}`}>
            <span>{stats.balance >= 0 ? '↑' : '↓'}</span>
            <span>Current balance</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Transactions</span>
            <div className="stat-card-icon icon-transactions">📊</div>
          </div>
          <div className="stat-card-value">{stats.transactionCount}</div>
          <div className="stat-card-change change-positive">
            <span>↑</span>
            <span>Total recorded</span>
          </div>
        </div>
      </div>

      <div className="main-content">
        <div className="chart-card">
          <div className="chart-card-header">
            <h2 className="chart-card-title">Income vs Expenses</h2>
            <p className="chart-card-subtitle">Last 7 days overview</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: '0.875rem' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '0.875rem' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="income" stroke="#059669" strokeWidth={3} dot={{ fill: '#059669', r: 5 }} />
              <Line type="monotone" dataKey="expenses" stroke="#dc2626" strokeWidth={3} dot={{ fill: '#dc2626', r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h2 className="chart-card-title">Expense Categories</h2>
            <p className="chart-card-subtitle">Breakdown by category</p>
          </div>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">
              <p>No expense data available</p>
            </div>
          )}
        </div>
      </div>

      <div className="main-content">
        <div className="transactions-section">
          <div className="transactions-header">
            <h2 className="transactions-title">Recent Transactions</h2>
            <button className="add-transaction-btn" onClick={() => setShowForm(!showForm)}>
              {showForm ? '✕ Cancel' : '+ Add Transaction'}
            </button>
          </div>

          {showForm && (
            <form className="transaction-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Description</label>
                  <input
                    type="text"
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter description"
                  />
                </div>
                <div className="form-group">
                  <label>Amount</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {Object.keys(CATEGORY_ICONS).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'income' | 'expense' })}
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Transaction
                </button>
              </div>
            </form>
          )}

          <div className="transactions-list">
            {transactions.map(transaction => (
              <div key={transaction.id} className="transaction-item">
                <div className="transaction-info">
                  <div
                    className="transaction-icon"
                    style={{
                      background: CATEGORY_COLORS[transaction.category] || '#e5e7eb',
                      color: '#374151'
                    }}
                  >
                    {CATEGORY_ICONS[transaction.category] || '📦'}
                  </div>
                  <div className="transaction-details">
                    <h4>{transaction.description}</h4>
                    <div className="transaction-meta">
                      <span className="transaction-category">{transaction.category}</span>
                      <span>•</span>
                      <span>{new Date(transaction.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  </div>
                </div>
                <div className="transaction-amount">
                  <span className={`amount ${transaction.type === 'income' ? 'amount-income' : 'amount-expense'}`}>
                    {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h2 className="chart-card-title">Top Spending</h2>
            <p className="chart-card-subtitle">By category</p>
          </div>
          <div className="category-breakdown">
            {categoryData.slice(0, 5).map((item, index) => (
              <div key={item.category} className="category-item">
                <div
                  className="category-icon"
                  style={{
                    background: CATEGORY_COLORS[item.category] || '#e5e7eb',
                    color: '#374151'
                  }}
                >
                  {CATEGORY_ICONS[item.category] || '📦'}
                </div>
                <div className="category-details">
                  <div className="category-header">
                    <span className="category-name">{item.category}</span>
                    <span className="category-amount">${item.amount.toFixed(2)}</span>
                  </div>
                  <div className="category-bar">
                    <div
                      className="category-bar-fill"
                      style={{ width: `${(item.amount / maxCategoryAmount) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
