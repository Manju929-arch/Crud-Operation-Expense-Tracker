import React, { useState, useEffect } from 'react';
import axios from 'axios';
import useTypingEffect from './useTypingEffect';
import './App.css';

// Create axios instance with baseURL
const api = axios.create({
  baseURL: 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
});

function App() {
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [editingId, setEditingId] = useState(null);

  // Fetch all expenses
  const fetchExpenses = async () => {
    try {
      const response = await api.get('/api/expenses');
      setExpenses(response.data);
    } catch (error) {
      console.error('Error fetching expenses:', error);
    }
  };

  // Add or update expense
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form data
    if (!title || !amount || !category || !date) {
      console.error('Please fill in all fields');
      return;
    }
    
    const expenseData = { 
      title, 
      amount: parseFloat(amount), 
      category, 
      date 
    };
    
    try {
      if (editingId) {
        // Update existing expense
        const response = await api.put(`/api/expenses/${editingId}`, expenseData);
        console.log('Expense updated:', response.data);
        setEditingId(null);
      } else {
        // Add new expense
        const response = await api.post('/api/expenses', expenseData);
        console.log('Expense created:', response.data);
      }
      
      // Reset form
      setTitle('');
      setAmount('');
      setCategory('');
      setDate('');
      
      // Refresh expenses list
      fetchExpenses();
    } catch (error) {
      console.error('Error saving expense:', error.response?.data || error.message);
    }
  };

  // Edit expense
  const handleEdit = (expense) => {
    setTitle(expense.title);
    setAmount(expense.amount);
    setCategory(expense.category);
    // Format date for input field
    const formattedDate = new Date(expense.date).toISOString().split('T')[0];
    setDate(formattedDate);
    setEditingId(expense._id);
  };

  // Delete expense
  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/expenses/${id}`);
      fetchExpenses();
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  // Load expenses on component mount
  useEffect(() => {
    fetchExpenses();
  }, []);

  // Calculate total expenses
  const totalExpenses = expenses.reduce((total, expense) => total + expense.amount, 0);
  
  // Typing effects
  const appTitle = useTypingEffect('💰 Expense Tracker', 100);
  const formTitle = useTypingEffect(editingId ? 'Edit Expense' : 'Add New Expense', 50);
  const expensesTitle = useTypingEffect('Expenses', 50);
  const noExpensesText = useTypingEffect('No expenses recorded yet.', 50);

  return (
    <div className="App">
      <div className="container">
        <h1 className="app-title">{appTitle}</h1>
        
        <div className="form-container">
          <h2>{formTitle}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="title">Title:</label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="amount">Amount ($):</label>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                step="0.01"
                min="0"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="category">Category:</label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="">Select a category</option>
                <option value="Food">Food</option>
                <option value="Transportation">Transportation</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Shopping">Shopping</option>
                <option value="Bills">Bills</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Education">Education</option>
                <option value="Other">Other</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="date">Date:</label>
              <input
                type="date"
                id="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            
            <button type="submit" className="btn-submit">
              {editingId ? 'Update Expense' : 'Add Expense'}
            </button>
            
            {editingId && (
              <button 
                type="button" 
                className="btn-cancel"
                onClick={() => {
                  setEditingId(null);
                  setTitle('');
                  setAmount('');
                  setCategory('');
                  setDate('');
                }}
              >
                Cancel
              </button>
            )}
          </form>
        </div>
        
        <div className="summary-container">
          <h2>Total Expenses: <span className="total-amount">${totalExpenses.toFixed(2)}</span></h2>
        </div>
        
        <div className="expenses-list">
          <h2>{expensesTitle}</h2>
          {expenses.length === 0 ? (
            <p className="no-expenses">{noExpensesText}</p>
          ) : (
            <ul>
              {expenses.map((expense) => (
                <li key={expense._id} className="expense-item">
                  <div className="expense-details">
                    <h3>{expense.title}</h3>
                    <p className="expense-amount">${expense.amount.toFixed(2)}</p>
                    <p className="expense-category">Category: {expense.category}</p>
                    <p className="expense-date">Date: {new Date(expense.date).toLocaleDateString()}</p>
                  </div>
                  <div className="expense-actions">
                    <button 
                      className="btn-edit"
                      onClick={() => handleEdit(expense)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn-delete"
                      onClick={() => handleDelete(expense._id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
