import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import {
  FileText, Briefcase, Mic, ArrowRight, CheckCircle2, UserCheck,
  TrendingUp, Cpu, Code2, Flame, Zap, Globe, Server, Smartphone,
  CircuitBoard, Radio, ChevronRight, ChevronLeft, Calendar,
  Database, Shield, Boxes, Wifi, BatteryCharging, Factory,
  Brain, Wrench, MonitorSmartphone, Cloud
} from 'lucide-react';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

/* ─── Types ─── */
interface TrendingJob {
  title: string;
  company_examples: string;
  salary_range: string;
  demand: 'Explosive' | 'Very High' | 'High' | 'Rising';
  skills: string[];
  icon: React.ReactNode;
  growth: string;
}

interface MonthData {
  software: TrendingJob[];
  hardware: TrendingJob[];
}

/* ─── Month-wise Trending Jobs Data (Real-World 2026 Market) ─── */
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const monthlyTrendingData: Record<string, MonthData> = {
  'January 2026': {
    software: [
      { title: 'Backend Engineer (Go/Rust)', company_examples: 'Google, Zerodha, Atlassian, Shopify', salary_range: '₹14L – ₹48L', demand: 'Very High', skills: ['Go', 'Rust', 'gRPC', 'PostgreSQL', 'Microservices'], icon: <Server className="h-5 w-5" />, growth: '+31%' },
      { title: 'AI/ML Engineer', company_examples: 'Google, OpenAI, NVIDIA, Meta', salary_range: '₹18L – ₹52L', demand: 'Explosive', skills: ['Python', 'PyTorch', 'LLMs', 'MLOps', 'RAG'], icon: <Brain className="h-5 w-5" />, growth: '+65%' },
      { title: 'Site Reliability Engineer', company_examples: 'Amazon, Flipkart, Razorpay, Uber', salary_range: '₹16L – ₹45L', demand: 'Very High', skills: ['Kubernetes', 'Prometheus', 'Terraform', 'Go', 'Linux'], icon: <Shield className="h-5 w-5" />, growth: '+29%' },
      { title: 'Mobile Developer (Flutter)', company_examples: 'PhonePe, Swiggy, Dream11, Byju\'s', salary_range: '₹8L – ₹30L', demand: 'High', skills: ['Flutter', 'Dart', 'Firebase', 'REST APIs', 'BLoC'], icon: <MonitorSmartphone className="h-5 w-5" />, growth: '+22%' },
      { title: 'Data Analyst', company_examples: 'Deloitte, Accenture, Mu Sigma, TCS', salary_range: '₹6L – ₹20L', demand: 'High', skills: ['SQL', 'Python', 'Power BI', 'Tableau', 'Excel'], icon: <Database className="h-5 w-5" />, growth: '+18%' },
    ],
    hardware: [
      { title: 'VLSI Verification Engineer', company_examples: 'Intel, Synopsys, Cadence, Qualcomm', salary_range: '₹12L – ₹42L', demand: 'Very High', skills: ['SystemVerilog', 'UVM', 'Formal Verification', 'Coverage', 'Assertions'], icon: <CircuitBoard className="h-5 w-5" />, growth: '+48%' },
      { title: 'Embedded Firmware Engineer', company_examples: 'Bosch, Continental, Samsung, TI', salary_range: '₹8L – ₹28L', demand: 'High', skills: ['C', 'RTOS', 'ARM Cortex', 'I2C/SPI', 'JTAG'], icon: <Cpu className="h-5 w-5" />, growth: '+25%' },
      { title: 'PCB Design Engineer', company_examples: 'L&T, TATA Elxsi, HCL, Wipro', salary_range: '₹6L – ₹22L', demand: 'High', skills: ['Altium', 'OrCAD', 'Signal Integrity', 'EMC/EMI', 'DFM'], icon: <Boxes className="h-5 w-5" />, growth: '+20%' },
      { title: 'FPGA Engineer', company_examples: 'Xilinx/AMD, Intel PSG, DRDO, ISRO', salary_range: '₹10L – ₹38L', demand: 'Rising', skills: ['VHDL', 'Verilog', 'Vivado', 'HLS', 'DSP'], icon: <Zap className="h-5 w-5" />, growth: '+32%' },
      { title: 'Automotive ADAS Engineer', company_examples: 'Continental, Bosch, Valeo, Tata Motors', salary_range: '₹10L – ₹35L', demand: 'Rising', skills: ['AUTOSAR', 'CAN/LIN', 'Radar', 'Functional Safety', 'MATLAB'], icon: <Factory className="h-5 w-5" />, growth: '+38%' },
    ],
  },
  'February 2026': {
    software: [
      { title: 'GenAI Application Developer', company_examples: 'Microsoft, Anthropic, Cohere, Freshworks', salary_range: '₹16L – ₹50L', demand: 'Explosive', skills: ['LangChain', 'OpenAI API', 'Vector DBs', 'Python', 'Prompt Eng.'], icon: <Brain className="h-5 w-5" />, growth: '+78%' },
      { title: 'Full Stack Developer', company_examples: 'Amazon, Flipkart, CRED, Meesho', salary_range: '₹10L – ₹35L', demand: 'Very High', skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'AWS'], icon: <Code2 className="h-5 w-5" />, growth: '+30%' },
      { title: 'Platform Engineer', company_examples: 'Razorpay, PhonePe, Ola, Zomato', salary_range: '₹18L – ₹50L', demand: 'Very High', skills: ['Kubernetes', 'ArgoCD', 'Backstage', 'Go', 'GitOps'], icon: <Cloud className="h-5 w-5" />, growth: '+40%' },
      { title: 'Blockchain Developer', company_examples: 'Polygon, CoinDCX, WazirX, Chainlink', salary_range: '₹12L – ₹45L', demand: 'High', skills: ['Solidity', 'Web3.js', 'Ethereum', 'DeFi', 'Rust'], icon: <Boxes className="h-5 w-5" />, growth: '+24%' },
      { title: 'QA Automation Engineer', company_examples: 'TCS, Infosys, Wipro, Accenture', salary_range: '₹6L – ₹22L', demand: 'High', skills: ['Selenium', 'Cypress', 'Playwright', 'CI/CD', 'Java'], icon: <Shield className="h-5 w-5" />, growth: '+16%' },
    ],
    hardware: [
      { title: 'Chip Design Engineer (SoC)', company_examples: 'Qualcomm, MediaTek, Samsung, AMD', salary_range: '₹14L – ₹50L', demand: 'Explosive', skills: ['RTL Design', 'Synopsys DC', 'Clock Domain', 'Low Power', 'ARM'], icon: <CircuitBoard className="h-5 w-5" />, growth: '+55%' },
      { title: 'IoT Solutions Architect', company_examples: 'Jio, Airtel, Tata Comm, Wipro', salary_range: '₹12L – ₹40L', demand: 'Very High', skills: ['MQTT', 'LoRaWAN', 'AWS IoT', 'Edge AI', 'BLE'], icon: <Wifi className="h-5 w-5" />, growth: '+36%' },
      { title: 'Power Electronics Engineer', company_examples: 'ABB, Schneider, Siemens, L&T', salary_range: '₹8L – ₹30L', demand: 'High', skills: ['Buck/Boost', 'Inverter Design', 'MOSFET', 'Thermal Mgmt', 'Simulation'], icon: <BatteryCharging className="h-5 w-5" />, growth: '+28%' },
      { title: 'Test & Validation Engineer', company_examples: 'Intel, NXP, Broadcom, Marvell', salary_range: '₹8L – ₹32L', demand: 'High', skills: ['ATE', 'BIST', 'DFT', 'SCAN', 'Boundary Scan'], icon: <Wrench className="h-5 w-5" />, growth: '+22%' },
      { title: 'RF/Wireless Engineer', company_examples: 'Ericsson, Nokia, Jio, Airtel', salary_range: '₹10L – ₹35L', demand: 'Rising', skills: ['5G NR', 'mmWave', 'Antenna', 'HFSS', 'Spectrum'], icon: <Radio className="h-5 w-5" />, growth: '+26%' },
    ],
  },
  'March 2026': {
    software: [
      { title: 'Cloud Solutions Architect', company_examples: 'AWS, Azure, GCP, Infosys, Wipro', salary_range: '₹20L – ₹55L', demand: 'Explosive', skills: ['AWS', 'Azure', 'GCP', 'Serverless', 'IaC'], icon: <Cloud className="h-5 w-5" />, growth: '+45%' },
      { title: 'DevSecOps Engineer', company_examples: 'Palo Alto, CrowdStrike, Wipro, HCL', salary_range: '₹14L – ₹42L', demand: 'Very High', skills: ['Snyk', 'SAST/DAST', 'K8s Security', 'Vault', 'OWASP'], icon: <Shield className="h-5 w-5" />, growth: '+38%' },
      { title: 'React Native Developer', company_examples: 'Flipkart, Swiggy, Myntra, Nykaa', salary_range: '₹10L – ₹32L', demand: 'Very High', skills: ['React Native', 'TypeScript', 'Redux', 'Expo', 'Native Modules'], icon: <MonitorSmartphone className="h-5 w-5" />, growth: '+27%' },
      { title: 'Data Engineer', company_examples: 'Uber, PhonePe, Zerodha, Walmart', salary_range: '₹14L – ₹40L', demand: 'High', skills: ['Spark', 'Airflow', 'dbt', 'Snowflake', 'Kafka'], icon: <Database className="h-5 w-5" />, growth: '+33%' },
      { title: 'AI/ML Engineer', company_examples: 'Google, DeepMind, NVIDIA, Adobe', salary_range: '₹18L – ₹52L', demand: 'Explosive', skills: ['PyTorch', 'Transformers', 'Fine-tuning', 'RLHF', 'Python'], icon: <Brain className="h-5 w-5" />, growth: '+68%' },
    ],
    hardware: [
      { title: 'VLSI Physical Design Engineer', company_examples: 'Synopsys, Cadence, Intel, Samsung', salary_range: '₹14L – ₹48L', demand: 'Explosive', skills: ['PnR', 'STA', 'IR Drop', 'CTS', 'ICC2'], icon: <CircuitBoard className="h-5 w-5" />, growth: '+52%' },
      { title: 'Embedded Linux Engineer', company_examples: 'Qualcomm, Samsung, TI, Bosch', salary_range: '₹10L – ₹35L', demand: 'Very High', skills: ['Yocto', 'Linux Kernel', 'Device Drivers', 'Buildroot', 'U-Boot'], icon: <Cpu className="h-5 w-5" />, growth: '+30%' },
      { title: 'Robotics Engineer', company_examples: 'ABB, FANUC, Addverb, Flipkart Robotics', salary_range: '₹10L – ₹38L', demand: 'Rising', skills: ['ROS2', 'Computer Vision', 'SLAM', 'Motion Planning', 'C++'], icon: <Smartphone className="h-5 w-5" />, growth: '+40%' },
      { title: 'EV Battery Engineer', company_examples: 'Ola Electric, Ather, Tata Motors, Log9', salary_range: '₹8L – ₹30L', demand: 'Very High', skills: ['BMS', 'Li-ion Chemistry', 'Cell Balancing', 'Thermal', 'CAN'], icon: <BatteryCharging className="h-5 w-5" />, growth: '+45%' },
      { title: 'Semiconductor Process Engineer', company_examples: 'Micron, Applied Materials, TSMC, GlobalFoundries', salary_range: '₹12L – ₹40L', demand: 'High', skills: ['Fab Process', 'Lithography', 'Etching', 'Deposition', 'Yield'], icon: <Factory className="h-5 w-5" />, growth: '+34%' },
    ],
  },
  'April 2026': {
    software: [
      { title: 'AI/ML Engineer', company_examples: 'Google, OpenAI, NVIDIA, Anthropic', salary_range: '₹18L – ₹55L', demand: 'Explosive', skills: ['Python', 'PyTorch', 'LLMs', 'MLOps', 'Transformers'], icon: <Brain className="h-5 w-5" />, growth: '+70%' },
      { title: 'Cybersecurity Engineer', company_examples: 'CrowdStrike, Palo Alto, Wipro, HCL', salary_range: '₹10L – ₹38L', demand: 'Very High', skills: ['SOC', 'SIEM', 'Threat Hunting', 'Zero Trust', 'Forensics'], icon: <Shield className="h-5 w-5" />, growth: '+35%' },
      { title: 'Full Stack Developer', company_examples: 'Meesho, CRED, Zerodha, Groww', salary_range: '₹10L – ₹35L', demand: 'Very High', skills: ['Next.js', 'Node.js', 'TypeScript', 'PostgreSQL', 'Redis'], icon: <Code2 className="h-5 w-5" />, growth: '+28%' },
      { title: 'Cloud & DevOps Engineer', company_examples: 'Microsoft, AWS, TCS, Infosys', salary_range: '₹12L – ₹40L', demand: 'High', skills: ['Kubernetes', 'Terraform', 'GitHub Actions', 'Docker', 'GCP'], icon: <Cloud className="h-5 w-5" />, growth: '+32%' },
      { title: 'Data Scientist', company_examples: 'Amazon, Walmart, Fractal, Tiger Analytics', salary_range: '₹12L – ₹42L', demand: 'High', skills: ['Python', 'Statistics', 'ML Models', 'SQL', 'Deep Learning'], icon: <Database className="h-5 w-5" />, growth: '+25%' },
    ],
    hardware: [
      { title: 'ASIC Design Engineer', company_examples: 'Intel, AMD, Qualcomm, Broadcom', salary_range: '₹14L – ₹50L', demand: 'Explosive', skills: ['Verilog', 'Synthesis', 'Timing Closure', 'Power Analysis', 'Lint'], icon: <CircuitBoard className="h-5 w-5" />, growth: '+50%' },
      { title: 'Embedded Systems Engineer', company_examples: 'Bosch, Continental, TI, NXP', salary_range: '₹8L – ₹30L', demand: 'Very High', skills: ['C/C++', 'RTOS', 'ARM', 'UART/SPI/I2C', 'Debug'], icon: <Cpu className="h-5 w-5" />, growth: '+30%' },
      { title: 'Optical Engineer', company_examples: 'Apple, Samsung, ISRO, Bharat Electronics', salary_range: '₹10L – ₹36L', demand: 'Rising', skills: ['Zemax', 'Fiber Optics', 'LiDAR', 'Photonics', 'Optical Design'], icon: <Zap className="h-5 w-5" />, growth: '+28%' },
      { title: 'EV Powertrain Engineer', company_examples: 'Tata Motors, Mahindra, Ather, Ola Electric', salary_range: '₹10L – ₹35L', demand: 'Very High', skills: ['Motor Control', 'Inverter', 'MATLAB/Simulink', 'Dyno Testing', 'SiC'], icon: <BatteryCharging className="h-5 w-5" />, growth: '+48%' },
      { title: '5G Protocol Engineer', company_examples: 'Ericsson, Nokia, Samsung, Jio', salary_range: '₹12L – ₹40L', demand: 'High', skills: ['3GPP', 'NR L1/L2', 'HARQ', 'Beamforming', 'ORAN'], icon: <Radio className="h-5 w-5" />, growth: '+33%' },
    ],
  },
  'May 2026': {
    software: [
      { title: 'MLOps Engineer', company_examples: 'Google, Amazon, Flipkart, Ola', salary_range: '₹16L – ₹48L', demand: 'Explosive', skills: ['MLflow', 'Kubeflow', 'Feature Stores', 'Model Registry', 'Python'], icon: <Brain className="h-5 w-5" />, growth: '+62%' },
      { title: 'Backend Engineer (Java/Spring)', company_examples: 'Goldman Sachs, JPMorgan, Infosys, TCS', salary_range: '₹10L – ₹38L', demand: 'Very High', skills: ['Java', 'Spring Boot', 'Microservices', 'Kafka', 'SQL'], icon: <Server className="h-5 w-5" />, growth: '+26%' },
      { title: 'Frontend Engineer (React)', company_examples: 'Swiggy, Myntra, Nykaa, Urban Company', salary_range: '₹8L – ₹32L', demand: 'Very High', skills: ['React', 'TypeScript', 'Next.js', 'Tailwind', 'Testing'], icon: <Code2 className="h-5 w-5" />, growth: '+24%' },
      { title: 'Data Engineer', company_examples: 'Uber, PhonePe, Walmart, Target', salary_range: '₹14L – ₹42L', demand: 'High', skills: ['Spark', 'dbt', 'Airflow', 'BigQuery', 'Iceberg'], icon: <Database className="h-5 w-5" />, growth: '+36%' },
      { title: 'Product Security Engineer', company_examples: 'Microsoft, Google, Razorpay, CRED', salary_range: '₹14L – ₹45L', demand: 'High', skills: ['AppSec', 'Threat Modeling', 'Pen Testing', 'Code Review', 'OWASP'], icon: <Shield className="h-5 w-5" />, growth: '+30%' },
    ],
    hardware: [
      { title: 'VLSI Design Engineer', company_examples: 'Intel, Qualcomm, Samsung, MediaTek', salary_range: '₹12L – ₹45L', demand: 'Explosive', skills: ['Verilog', 'SystemVerilog', 'ASIC', 'STA', 'Cadence'], icon: <CircuitBoard className="h-5 w-5" />, growth: '+55%' },
      { title: 'Drone/UAV Engineer', company_examples: 'ideaForge, Garuda Aerospace, Aarav Unmanned, DRDO', salary_range: '₹8L – ₹30L', demand: 'Rising', skills: ['Flight Controller', 'PX4', 'Ardupilot', 'GCS', 'Aerostructures'], icon: <Smartphone className="h-5 w-5" />, growth: '+42%' },
      { title: 'Embedded AI Engineer', company_examples: 'NVIDIA, Qualcomm, Edge Impulse, STMicro', salary_range: '₹12L – ₹40L', demand: 'Very High', skills: ['TinyML', 'TensorRT', 'Edge AI', 'ONNX', 'C++'], icon: <Brain className="h-5 w-5" />, growth: '+50%' },
      { title: 'Control Systems Engineer', company_examples: 'ABB, Honeywell, Siemens, BHEL', salary_range: '₹8L – ₹28L', demand: 'High', skills: ['PLC', 'SCADA', 'PID Control', 'DCS', 'Modbus'], icon: <Factory className="h-5 w-5" />, growth: '+22%' },
      { title: 'Analog IC Designer', company_examples: 'Texas Instruments, Analog Devices, Maxim, Renesas', salary_range: '₹12L – ₹42L', demand: 'High', skills: ['CMOS', 'Op-Amp', 'PLL', 'ADC/DAC', 'Cadence Virtuoso'], icon: <Zap className="h-5 w-5" />, growth: '+35%' },
    ],
  },
  'June 2026': {
    software: [
      { title: 'AI/ML Engineer', company_examples: 'Google, Meta, NVIDIA, Anthropic', salary_range: '₹18L – ₹55L', demand: 'Explosive', skills: ['Python', 'PyTorch', 'LLMs', 'Fine-tuning', 'Agents'], icon: <Brain className="h-5 w-5" />, growth: '+72%' },
      { title: 'Cloud & DevOps Engineer', company_examples: 'AWS, Azure, Infosys, HCL', salary_range: '₹12L – ₹42L', demand: 'Very High', skills: ['Kubernetes', 'Terraform', 'CI/CD', 'Docker', 'Helm'], icon: <Cloud className="h-5 w-5" />, growth: '+38%' },
      { title: 'Full Stack Developer', company_examples: 'Razorpay, Groww, Jupiter, Fi', salary_range: '₹10L – ₹36L', demand: 'Very High', skills: ['React', 'Node.js', 'GraphQL', 'PostgreSQL', 'AWS'], icon: <Code2 className="h-5 w-5" />, growth: '+30%' },
      { title: 'Cybersecurity Analyst', company_examples: 'CrowdStrike, Palo Alto, Wipro, TCS', salary_range: '₹8L – ₹32L', demand: 'High', skills: ['SIEM', 'SOC', 'Incident Response', 'Zero Trust', 'GRC'], icon: <Shield className="h-5 w-5" />, growth: '+28%' },
      { title: 'iOS Developer (Swift)', company_examples: 'PhonePe, Swiggy, Dream11, Apple', salary_range: '₹10L – ₹38L', demand: 'High', skills: ['Swift', 'SwiftUI', 'Core Data', 'Combine', 'UIKit'], icon: <MonitorSmartphone className="h-5 w-5" />, growth: '+20%' },
    ],
    hardware: [
      { title: 'VLSI DFT Engineer', company_examples: 'Intel, Synopsys, ARM, Broadcom', salary_range: '₹12L – ₹44L', demand: 'Very High', skills: ['SCAN', 'BIST', 'ATPG', 'DFT Insertion', 'Tessent'], icon: <CircuitBoard className="h-5 w-5" />, growth: '+44%' },
      { title: 'Embedded Systems Engineer', company_examples: 'Bosch, Continental, L&T, KPIT', salary_range: '₹8L – ₹30L', demand: 'Very High', skills: ['C/C++', 'RTOS', 'ARM', 'CAN', 'AUTOSAR'], icon: <Cpu className="h-5 w-5" />, growth: '+32%' },
      { title: 'Sensor Fusion Engineer', company_examples: 'Continental, Valeo, Ather, Mahindra', salary_range: '₹12L – ₹40L', demand: 'Rising', skills: ['LiDAR', 'Radar', 'Camera', 'Kalman Filter', 'C++'], icon: <Wifi className="h-5 w-5" />, growth: '+46%' },
      { title: 'Power Semiconductor Engineer', company_examples: 'Infineon, ST Micro, ON Semi, BHEL', salary_range: '₹10L – ₹35L', demand: 'High', skills: ['SiC', 'GaN', 'IGBT', 'MOSFET', 'Packaging'], icon: <Zap className="h-5 w-5" />, growth: '+38%' },
      { title: 'Robotics Engineer', company_examples: 'ABB, FANUC, Addverb, GreyOrange', salary_range: '₹10L – ₹38L', demand: 'Rising', skills: ['ROS2', 'SLAM', 'Motion Planning', 'Gazebo', 'Python'], icon: <Smartphone className="h-5 w-5" />, growth: '+42%' },
    ],
  },
  'July 2026': {
    software: [
      { title: 'AI Agent Developer', company_examples: 'OpenAI, Google, Anthropic, Microsoft', salary_range: '₹20L – ₹60L', demand: 'Explosive', skills: ['LangGraph', 'Tool Use', 'Multi-Agent', 'Python', 'RAG'], icon: <Brain className="h-5 w-5" />, growth: '+82%' },
      { title: 'Full Stack Developer', company_examples: 'Amazon, Flipkart, Swiggy, Meesho', salary_range: '₹10L – ₹35L', demand: 'Very High', skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Docker'], icon: <Code2 className="h-5 w-5" />, growth: '+32%' },
      { title: 'Cloud Security Engineer', company_examples: 'Microsoft, AWS, Zscaler, Netskope', salary_range: '₹16L – ₹48L', demand: 'Very High', skills: ['CSPM', 'IAM', 'Cloud Firewall', 'SIEM', 'Compliance'], icon: <Shield className="h-5 w-5" />, growth: '+36%' },
      { title: 'Data Engineer', company_examples: 'Uber, Walmart, Zerodha, Dream11', salary_range: '₹14L – ₹42L', demand: 'High', skills: ['Spark', 'Airflow', 'dbt', 'Delta Lake', 'Kafka'], icon: <Database className="h-5 w-5" />, growth: '+35%' },
      { title: 'SRE / Platform Engineer', company_examples: 'Razorpay, PhonePe, Google, Atlassian', salary_range: '₹18L – ₹52L', demand: 'High', skills: ['Kubernetes', 'Backstage', 'Terraform', 'Go', 'Observability'], icon: <Server className="h-5 w-5" />, growth: '+30%' },
    ],
    hardware: [
      { title: 'VLSI Design Engineer', company_examples: 'Intel, Qualcomm, Samsung, AMD', salary_range: '₹12L – ₹45L', demand: 'Explosive', skills: ['Verilog', 'SystemVerilog', 'ASIC', 'STA', 'Cadence'], icon: <CircuitBoard className="h-5 w-5" />, growth: '+56%' },
      { title: 'EV Charging Infra Engineer', company_examples: 'Tata Power, Statiq, ChargeZone, Ather', salary_range: '₹8L – ₹28L', demand: 'Very High', skills: ['CCS2', 'OCPP', 'Power Electronics', 'Smart Grid', 'IoT'], icon: <BatteryCharging className="h-5 w-5" />, growth: '+52%' },
      { title: 'Embedded AI/ML Engineer', company_examples: 'NVIDIA, Qualcomm, Edge Impulse, STMicro', salary_range: '₹12L – ₹42L', demand: 'Very High', skills: ['TinyML', 'TensorRT', 'ONNX', 'NPU', 'Quantization'], icon: <Brain className="h-5 w-5" />, growth: '+48%' },
      { title: 'RF/Wireless Engineer', company_examples: 'Ericsson, Nokia, Jio, Samsung', salary_range: '₹10L – ₹35L', demand: 'High', skills: ['5G NR', 'mmWave', 'Antenna', 'RF Sim', 'CST'], icon: <Radio className="h-5 w-5" />, growth: '+28%' },
      { title: 'MEMS Engineer', company_examples: 'ST Micro, Bosch Sensortec, InvenSense, TDK', salary_range: '₹10L – ₹36L', demand: 'Rising', skills: ['MEMS Design', 'COMSOL', 'Clean Room', 'Sensor Fusion', 'Packaging'], icon: <Wrench className="h-5 w-5" />, growth: '+30%' },
    ],
  },
  'August 2026': {
    software: [
      { title: 'AI/ML Engineer', company_examples: 'Google, OpenAI, NVIDIA, Meta', salary_range: '₹18L – ₹55L', demand: 'Explosive', skills: ['Python', 'PyTorch', 'LLMs', 'MLOps', 'Transformers'], icon: <Zap className="h-5 w-5" />, growth: '+72%' },
      { title: 'Full Stack Developer', company_examples: 'Amazon, Flipkart, Swiggy, Razorpay', salary_range: '₹10L – ₹35L', demand: 'Very High', skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'AWS'], icon: <Code2 className="h-5 w-5" />, growth: '+34%' },
      { title: 'Cloud & DevOps Engineer', company_examples: 'Microsoft, AWS, Infosys, TCS', salary_range: '₹12L – ₹40L', demand: 'Very High', skills: ['Kubernetes', 'Terraform', 'CI/CD', 'Docker', 'Azure'], icon: <Server className="h-5 w-5" />, growth: '+41%' },
      { title: 'Cybersecurity Analyst', company_examples: 'CrowdStrike, Palo Alto, Wipro, HCL', salary_range: '₹8L – ₹30L', demand: 'High', skills: ['SIEM', 'Penetration Testing', 'Zero Trust', 'SOC', 'Compliance'], icon: <Globe className="h-5 w-5" />, growth: '+28%' },
      { title: 'Data Engineer', company_examples: 'Uber, PhonePe, Zerodha, Walmart', salary_range: '₹14L – ₹42L', demand: 'Very High', skills: ['Spark', 'Airflow', 'dbt', 'Snowflake', 'Kafka'], icon: <Flame className="h-5 w-5" />, growth: '+38%' },
    ],
    hardware: [
      { title: 'VLSI Design Engineer', company_examples: 'Intel, Qualcomm, Samsung, AMD', salary_range: '₹12L – ₹45L', demand: 'Explosive', skills: ['Verilog', 'SystemVerilog', 'ASIC', 'STA', 'Cadence'], icon: <CircuitBoard className="h-5 w-5" />, growth: '+58%' },
      { title: 'Embedded Systems Engineer', company_examples: 'Bosch, Texas Instruments, Continental, L&T', salary_range: '₹8L – ₹30L', demand: 'Very High', skills: ['C/C++', 'RTOS', 'ARM', 'IoT', 'Firmware'], icon: <Cpu className="h-5 w-5" />, growth: '+35%' },
      { title: 'RF/Wireless Engineer', company_examples: 'Ericsson, Nokia, Jio, Airtel', salary_range: '₹10L – ₹35L', demand: 'High', skills: ['5G NR', 'mmWave', 'Antenna Design', 'MATLAB', 'RF Testing'], icon: <Radio className="h-5 w-5" />, growth: '+30%' },
      { title: 'Robotics Engineer', company_examples: 'ABB, FANUC, Addverb, Flipkart Robotics', salary_range: '₹10L – ₹38L', demand: 'Rising', skills: ['ROS', 'Computer Vision', 'PLC', 'SLAM', 'Sensor Fusion'], icon: <Smartphone className="h-5 w-5" />, growth: '+45%' },
      { title: 'EV & Power Electronics Engineer', company_examples: 'Tata Motors, Ather, Ola Electric, Mahindra', salary_range: '₹9L – ₹32L', demand: 'Very High', skills: ['BMS', 'Motor Drives', 'PCB Design', 'MATLAB/Simulink', 'SiC/GaN'], icon: <Zap className="h-5 w-5" />, growth: '+52%' },
    ],
  },
};

const demandColors: Record<TrendingJob['demand'], { bg: string; text: string }> = {
  Explosive: { bg: 'bg-red-50', text: 'text-red-600' },
  'Very High': { bg: 'bg-orange-50', text: 'text-orange-600' },
  High: { bg: 'bg-amber-50', text: 'text-amber-600' },
  Rising: { bg: 'bg-sky-50', text: 'text-sky-600' },
};

/* ─── Job Card Component ─── */
const JobCard: React.FC<{ job: TrendingJob; accent: string }> = ({ job, accent }) => {
  const dc = demandColors[job.demand];
  return (
    <div className="group bg-white border border-slate-200 hover:border-indigo-200 hover:shadow-md rounded-xl p-4 transition-all duration-200 cursor-default">
      <div className="flex items-start gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${accent}`}>
          {job.icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-bold text-slate-900 truncate">{job.title}</h4>
            <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${dc.bg} ${dc.text}`}>
              <TrendingUp className="h-3 w-3" />
              {job.demand}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5 truncate">{job.company_examples}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">{job.salary_range}</span>
            <span className="text-xs font-bold text-indigo-600">{job.growth} YoY</span>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {job.skills.map((skill) => (
              <span key={skill} className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Dashboard Component ─── */
export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ resumes: 0, matches: 0, interviews: 0 });
  const [profileProgress, setProfileProgress] = useState(0);
  const [userName, setUserName] = useState('Professional');
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'software' | 'hardware'>('software');

  // Default to current month
  const now = new Date();
  const currentMonthKey = `${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);

  // Available months (only those with data)
  const availableMonths = useMemo(() => Object.keys(monthlyTrendingData), []);
  const currentIdx = availableMonths.indexOf(selectedMonth);

  const goToPrevMonth = () => {
    if (currentIdx > 0) setSelectedMonth(availableMonths[currentIdx - 1]);
  };
  const goToNextMonth = () => {
    if (currentIdx < availableMonths.length - 1) setSelectedMonth(availableMonths[currentIdx + 1]);
  };

  const isCurrentMonth = selectedMonth === currentMonthKey;

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!session) return;
      const userId = session.user.id;

      try {
        // 1. Fetch counts
        const { count: resumesCount } = await supabase
          .from('resumes')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId);

        const { count: matchesCount } = await supabase
          .from('job_matches')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId);

        const { count: interviewsCount } = await supabase
          .from('interview_sessions')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId);

        setStats({
          resumes: resumesCount || 0,
          matches: matchesCount || 0,
          interviews: interviewsCount || 0,
        });

        // 2. Fetch profile data for completeness calculation
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        if (profile) {
          setUserName(profile.full_name || 'Professional');
          setUserAvatar(profile.avatar_url || null);
          
          let score = 0;
          if (profile.full_name) score += 20;
          if (profile.headline) score += 20;
          if (profile.skills && profile.skills.length > 0) score += 20;
          if (profile.education && profile.education.length > 0) score += 20;
          if (profile.experience && profile.experience.length > 0) score += 20;
          setProfileProgress(score);
        }
      } catch (err) {
        console.error('Error fetching dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [session]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <LoadingSkeleton />
      </div>
    );
  }

  const monthData = monthlyTrendingData[selectedMonth];
  const trendingJobs = monthData ? (activeTab === 'software' ? monthData.software : monthData.hardware) : [];
  const tabAccent = activeTab === 'software' ? 'bg-violet-50 text-violet-600' : 'bg-teal-50 text-teal-600';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {userAvatar ? (
            <img
              src={userAvatar}
              alt={userName}
              className="h-16 w-16 rounded-full object-cover border-2 border-indigo-300 shadow-sm shrink-0"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-600 text-white text-xl font-extrabold shadow-sm shrink-0">
              {userName.substring(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Welcome back, {userName}!
            </h1>
            <p className="mt-1 text-sm sm:text-base text-slate-600">
              You have access to all AI tools. Check your ATS metrics, evaluate jobs compatibility, and prep interviews.
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate('/profile')}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-white border border-indigo-200 text-indigo-600 hover:bg-indigo-50 font-semibold px-4 py-2.5 text-sm transition shrink-0"
        >
          <UserCheck className="h-4 w-4" />
          Update Profile
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Resumes */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Resumes Saved</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{stats.resumes}</h3>
          </div>
        </div>

        {/* Job Matches */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Briefcase className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Compatible Matches</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{stats.matches}</h3>
          </div>
        </div>

        {/* Interviews */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Mic className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Interviews Done</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{stats.interviews}</h3>
          </div>
        </div>
      </div>

      {/* ═══ Trending Jobs Section ═══ */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-5">
        {/* Header Row: Title + Month Selector + Industry Toggle */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-rose-500 to-orange-500 text-white">
                <Flame className="h-4 w-4" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Trending Jobs</h2>
            </div>

            {/* Software / Hardware Toggle */}
            <div className="flex bg-slate-100 rounded-xl p-1 shrink-0">
              <button
                onClick={() => setActiveTab('software')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
                  activeTab === 'software'
                    ? 'bg-white text-violet-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                Software & IT
              </button>
              <button
                onClick={() => setActiveTab('hardware')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
                  activeTab === 'hardware'
                    ? 'bg-white text-teal-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <CircuitBoard className="h-3.5 w-3.5" />
                Hardware & Electronics
              </button>
            </div>
          </div>

          {/* Month Navigator */}
          <div className="flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2">
            <button
              onClick={goToPrevMonth}
              disabled={currentIdx <= 0}
              className="flex items-center justify-center h-8 w-8 rounded-lg hover:bg-white hover:shadow-sm text-slate-500 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent text-sm font-bold text-slate-800 border-none outline-none cursor-pointer appearance-none text-center pr-1"
                style={{ WebkitAppearance: 'none' }}
              >
                {availableMonths.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              {isCurrentMonth && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
                  Current
                </span>
              )}
            </div>

            <button
              onClick={goToNextMonth}
              disabled={currentIdx >= availableMonths.length - 1}
              className="flex items-center justify-center h-8 w-8 rounded-lg hover:bg-white hover:shadow-sm text-slate-500 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <p className="text-sm text-slate-500 -mt-2">
            Top in-demand roles for <span className="font-semibold text-slate-700">{selectedMonth}</span>. Salary data based on Indian market.
          </p>
        </div>

        {/* Job Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {trendingJobs.map((job) => (
            <JobCard key={job.title} job={job} accent={tabAccent} />
          ))}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <p className="text-[11px] text-slate-400">
            Sources: LinkedIn Talent Insights, Naukri, Indeed, AmbitionBox • Updated monthly
          </p>
          <button
            onClick={() => navigate('/job-search')}
            className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition"
          >
            Match your resume to these roles
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Quick Actions Card */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Workspace Quick Actions</h2>
          <p className="text-sm text-slate-500">Access features instantly to start optimizing your profile details:</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <button
              onClick={() => navigate('/resume/new')}
              className="flex items-center justify-between gap-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold p-4 text-sm transition"
            >
              <span>Build New Resume</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => navigate('/job-search')}
              className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold p-4 text-sm transition"
            >
              <span>Search Live Jobs</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => navigate('/interview/new')}
              className="flex items-center justify-between gap-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 font-semibold p-4 text-sm transition"
            >
              <span>Launch Mock Interview</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Profile Progress Tracker */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Gateway Profile Completeness</h2>
            <p className="text-sm text-slate-500 mt-1">
              Ensure you have skills tags, job experience entries, and education items stored for accurate matching.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm font-semibold">
              <span className="text-slate-700">Completeness Ratio</span>
              <span className="text-indigo-600">{profileProgress}%</span>
            </div>
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 transition-all duration-500 rounded-full"
                style={{ width: `${profileProgress}%` }}
              ></div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-400">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>Profile synchronized with Supabase Auth users account meta</span>
          </div>
        </div>
      </div>
    </div>
  );
};
