import { useState, useEffect, useContext } from 'react';
import api from '../services/api'; 
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import { formatDate } from '../utils/formatDate';

const Equipment = () => {
  const { user } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  
  const [formData, setFormData] = useState({ 
    name: '', 
    status: 'Operational', 
    lastMaintained: new Date().toISOString().split('T')[0] 
  });

  useEffect(() => {
    fetchEquipment();
  }, []);

  const fetchEquipment = async () => {
    try {
      const res = await api.get('/equipment');
      setItems(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load equipment');
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/equipment', formData);
      setItems([res.data, ...items]); 
      toast.success('Equipment Added');
      setShowModal(false);
      // Reset form
      setFormData({ name: '', status: 'Operational', lastMaintained: new Date().toISOString().split('T')[0] });
    } catch (err) {
      toast.error('Failed to add equipment');
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Are you sure you want to remove this item?")) return;
    try {
      await api.delete(`/equipment/${id}`);
      setItems(items.filter(item => item._id !== id));
      toast.success('Item Removed');
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const canEdit = user?.role === 'admin' || user?.role === 'trainer';

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Equipment Inventory</h1>
        {canEdit && (
          <button 
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 font-bold"
          >
            + Add Equipment
          </button>
        )}
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="py-4 px-6 text-left font-bold text-gray-600">Item Name</th>
              <th className="py-4 px-6 text-left font-bold text-gray-600">Status</th>
              <th className="py-4 px-6 text-left font-bold text-gray-600">Last Maintained</th>
              <th className="py-4 px-6 text-left font-bold text-gray-600">Action</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center py-6 text-gray-500">No equipment found. Add some!</td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item._id} className="border-b hover:bg-gray-50 transition">
                  <td className="py-4 px-6 font-medium text-gray-800">{item.name}</td>
                  <td className="py-4 px-6">
                    <span className={`px-3 py-1 rounded-full text-xs uppercase font-bold tracking-wide ${
                      item.status === 'Operational' ? 'bg-green-100 text-green-800' : 
                      item.status === 'Out of Order' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  {/* If Out of Order, show N/A instead of a date */}
                  <td className="py-4 px-6 text-gray-600">
                    {item.status === 'Out of Order' ? 'N/A' : formatDate(item.lastMaintained)}
                  </td>
                  <td className="py-4 px-6 flex space-x-3">
                    <button className="text-blue-500 hover:underline text-sm font-semibold">Log Maintenance</button>
                    {canEdit && (
                      <button 
                        onClick={() => handleDelete(item._id)}
                        className="text-red-500 hover:underline text-sm font-semibold"
                      >
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* --- ADD MODAL --- */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-96 shadow-2xl animate-fade-in">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Add New Equipment</h2>
            <form onSubmit={handleAdd}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Equipment Name</label>
                <input 
                  type="text" 
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. Treadmill X1"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required 
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Status</label>
                <select 
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                >
                  <option value="Operational">Operational</option>
                  <option value="Maintenance Needed">Maintenance Needed</option>
                  <option value="Out of Order">Out of Order</option>
                </select>
              </div>

              {/* --- CONDITIONAL RENDERING --- */}
              {/* Only show this field if status is NOT 'Out of Order' */}
              {formData.status !== 'Out of Order' && (
                <div className="mb-6">
                  <label className="block text-gray-700 text-sm font-bold mb-2">Last Maintained</label>
                  <input 
                    type="date" 
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.lastMaintained}
                    onChange={(e) => setFormData({...formData, lastMaintained: e.target.value})}
                    required 
                  />
                </div>
              )}

              <div className="flex justify-end space-x-2">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)} 
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition font-bold"
                >
                  Add Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Equipment;