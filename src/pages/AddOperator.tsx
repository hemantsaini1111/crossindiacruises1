import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, X } from 'lucide-react';
import './AddOperator.css';

interface OperatorForm {
    businessName: string;
    email: string;
    region: string;
    contactPhone: string;
}

const AddOperator: React.FC = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState<OperatorForm>({
        businessName: '',
        email: '',
        region: '',
        contactPhone: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, you would POST to backend. Here we just log.
        console.log('New operator submitted:', form);
        // After adding, go back to operator management list.
        navigate('/admin/operators');
    };

    return (
        <div className="add-operator-page">
            <header className="ao-header">
                <button className="ao-back-btn" onClick={() => navigate(-1)} title="Back">
                    <ArrowLeft size={20} />
                </button>
                <h1>Add New Operator</h1>
            </header>
            <form className="ao-form" onSubmit={handleSubmit}>
                <div className="ao-field">
                    <label htmlFor="businessName">Business / Operator Name</label>
                    <input
                        id="businessName"
                        name="businessName"
                        type="text"
                        required
                        value={form.businessName}
                        onChange={handleChange}
                        placeholder="e.g., River Wave Cruises"
                    />
                </div>
                <div className="ao-field">
                    <label htmlFor="email">Contact Email</label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        placeholder="contact@riverwave.in"
                    />
                </div>
                <div className="ao-field">
                    <label htmlFor="region">Region / City</label>
                    <input
                        id="region"
                        name="region"
                        type="text"
                        required
                        value={form.region}
                        onChange={handleChange}
                        placeholder="Varanasi, UP"
                    />
                </div>
                <div className="ao-field">
                    <label htmlFor="contactPhone">Contact Phone</label>
                    <input
                        id="contactPhone"
                        name="contactPhone"
                        type="tel"
                        value={form.contactPhone}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                    />
                </div>
                <div className="ao-actions">
                    <button type="submit" className="ao-save-btn">
                        <Save size={16} /> Save Operator
                    </button>
                    <Link to="/admin/operators" className="ao-cancel-btn">
                        <X size={16} /> Cancel
                    </Link>
                </div>
            </form>
        </div>
    );
};

export default AddOperator;
