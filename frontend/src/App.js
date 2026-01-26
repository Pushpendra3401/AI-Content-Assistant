import { useState, useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "./App.css";

function App() {
  const [topic, setTopic] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState("en");

  

  const blogRef = useRef();

  const renderBold = (text) => {
    const parts = [];
    const regex = /\*\*(.+?)\*\*/g;
    let lastIndex = 0;
    let match;
    let key = 0;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
      parts.push(<strong key={`b${key++}`}>{match[1]}</strong>);
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) parts.push(text.slice(lastIndex));
    return parts;
  };

  /* 🚀 GENERATE CONTENT */
  const generateContent = async () => {
    if (!topic.trim()) {
      alert("Please enter a topic");
      return;
    }

    setLoading(true);
    setContent("");
    

    try {
      const response = await fetch("/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, language }),
      });

      const data = await response.json();
      setContent(data.content);
      
    } catch (error) {
      console.error(error);
      setContent("Something went wrong. Please try again.");
    }

    setLoading(false);
  };

  

  /* 📄 PDF DOWNLOAD */
  const downloadPDF = async () => {
    const element = blogRef.current;
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
    heightLeft -= pdfHeight;

    while (heightLeft > 0) {
      position -= pdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    pdf.save("blog.pdf");
  };

  /* 🧠 CUSTOM RENDER (NO MARKDOWN) */
  const renderContent = () =>
    content.split("\n").map((line, index) => {
      const trimmed = line.trim();
      if (/^title:/i.test(trimmed) || trimmed.startsWith("शीर्षक:")) {
        return (
          <div key={index} className="title">
            {renderBold(trimmed.replace(/^[Tt][Ii][Tt][Ll][Ee]:/, "").replace("शीर्षक:", "").trim())}
          </div>
        );
      }

      if (/^meta/i.test(trimmed) || trimmed.startsWith("मेटा")) {
        return (
          <div key={index} className="meta">
            {renderBold(trimmed)}
          </div>
        );
      }

      const headingPatterns = [
        /^Introduction:?$/i,
        /^Physical Health Benefits:?$/i,
        /^Mental Health Benefits:?$/i,
        /^Emotional and Relationship Benefits:?$/i,
        /^Conclusion:?$/i,
        /^Diet Plan:?$/i,
        /^Exercise Plan:?$/i,
        /^Lifestyle and Sleep:?$/i,
        /^Common Mistakes:?$/i,
        /^Weekly Sample Schedule:?$/i,
        /^परिचय:?$/,
        /^शारीरिक स्वास्थ्य लाभ:?$/,
        /^मानसिक स्वास्थ्य लाभ:?$/,
        /^भावनात्मक और संबंध लाभ:?$/,
        /^निष्कर्ष:?$/,
        /^आहार योजना:?$/,
        /^व्यायाम योजना:?$/,
        /^जीवनशैली और नींद:?$/,
        /^सामान्य गलतियाँ:?$/,
        /^साप्ताहिक समय-सारणी:?$/,
      ];
      if (headingPatterns.some((re) => re.test(trimmed))) {
        return (
          <div key={index} className="heading">
            {trimmed}
          </div>
        );
      }

      return (
        <p key={index} className="paragraph">
          {renderBold(trimmed)}
        </p>
      );
    });

  return (
    <div className="container">
      <h1>AI Content Assistant</h1>

      <div className="input-box">
        <input
          type="text"
          placeholder="Enter blog topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />

        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="en">English</option>
          <option value="hi">Hindi</option>
        </select>

        <button onClick={generateContent} disabled={loading}>
          {loading ? "Generating..." : "Generate"}
        </button>
      </div>

      

      {content && (
        <>
          <div className="download-box">
            <button className="pdf-btn" onClick={downloadPDF}>
              Download PDF
            </button>
          </div>

          <div className="output" ref={blogRef}>
            {renderContent()}
          </div>
        </>
      )}
    </div>
  );
}

export default App;
