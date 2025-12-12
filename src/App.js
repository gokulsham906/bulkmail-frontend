import React, { useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import Swal from "sweetalert2"; // ✅ Import SweetAlert2

function App() {
  const [msg, setMsg] = useState("");
  const [status, setStatus] = useState(false);
  const [emailList, setEmailList] = useState([]);

  // ✅ Correct Backend URL (your Render deployment)
  const BACKEND_URL =
    process.env.NODE_ENV === "production"
      ? "https://bulkmail-backend-2-ctnq.onrender.com"
      : "http://localhost:5000";

  // ✅ Handle message input
  function handleMsg(evt) {
    setMsg(evt.target.value);
  }

  // ✅ Handle Excel file upload
  function handleFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      const data = e.target.result;
      const workbook = XLSX.read(data, { type: "binary" });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];

      const sheetData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      // ✅ Assuming emails are in the first column
      const extractedEmails = sheetData
        .map((row) => row[0])
        .filter((email) => typeof email === "string" && email.includes("@"));

      setEmailList(extractedEmails);
    };
    reader.readAsBinaryString(file);
  }

  // ✅ Send Mail Function
  async function send() {
    if (emailList.length === 0) {
      Swal.fire("⚠️ No Emails!", "Please upload a valid Excel file first.", "warning");
      return;
    }

    if (!msg.trim()) {
      Swal.fire("✉️ Empty Message!", "Please enter a message before sending.", "warning");
      return;
    }

    setStatus(true);

    try {
      await axios.post(`${BACKEND_URL}/sendmail`, { msg, emailList });

      Swal.fire({
        icon: "success",
        title: "✅ Mail sent successfully!",
        showConfirmButton: true,
        confirmButtonColor: "#00BFA6",
      });

      setMsg("");
    } catch (err) {
      console.error("❌ Error sending mail:", err);
      Swal.fire("❌ Error", "Failed to send mail. Please check backend or network.", "error");
    } finally {
      setStatus(false);
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="bg-yellow-900 text-white text-center">
        <h1 className="text-2xl font-medium px-5 py-3">Bulk Mail</h1>
      </div>

      {/* Info Section */}
      <div className="bg-pink-700 text-white text-center">
        <h1 className="font-medium px-5 py-3">
          We can help your business send multiple emails at once
        </h1>
      </div>

      {/* Upload Section */}
      <div className="bg-green-800 text-white text-center">
        <h1 className="font-medium px-5 py-3">Upload Excel File</h1>
      </div>

      {/* Main Form */}
      <div className="bg-purple-500 flex flex-col items-center text-black px-5 py-3">
        <textarea
          onChange={handleMsg}
          value={msg}
          className="w-[80%] h-32 py-2 outline-none px-2 border border-black rounded-md"
          placeholder="Enter your message"
        ></textarea>

        <div className="flex flex-col items-center mt-4">
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFile}
            className="mt-2 mb-4 border border-solid"
          />
          <p className="mb-3 text-center">
            Total emails in the file: {emailList.length}
          </p>
          <button
            onClick={send}
            className="bg-red-500 py-2 px-4 text-white font-medium rounded-md hover:bg-red-600"
          >
            {status ? "Sending..." : "Send"}
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-yellow-900 p-10"></div>
      <div className="bg-green-900 p-11"></div>
    </div>
  );
}

export default App;
