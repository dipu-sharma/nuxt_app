<template>
	<div class="line-chart-container">
		<BaseChart type="line" :data="chartData" :options="chartOptions" :is_gradient="true" :height="300" />
	</div>
</template>

<script setup>
import { useThemeStore } from '~/stores/themeStore'
const themeStore = useThemeStore()
import BaseChart from './BaseChart.vue'
const chartData = {
	labels: [
		'January',
		'February',
		'March',
		'April',
		'May',
		'June',
		'July',
		'August',
		'September',
		'October',
		'November',
		'December',
	],
	datasets: [
		{
			label: 'Revenue',
			data: [65, 59, 80, 17, 50, 60, 30, 45, 25, 75, 69, 34],
			borderColor: '#ff6384',
			fill: false,
			tension: 0.4,
			datalabels: {
				labels: {
					title: null,
				},
			},
		},
		{
			label: 'Expenses',
			data: [45, 49, 60, 10, 50, 70, 30, 25, 42, 39, 55, 12],
			pointStyle: 'circle',
			fill: false,
			tension: 0.4,
			datalabels: {
				labels: {
					title: null,
				},
			},
		},
		{
			label: 'Profit',
			data: [20, 10, 20, 15, 42, 35, 78, 48, 23, 15, 34, 12],
			pointStyle: 'circle',
			fill: false,
			tension: 0.4,
			datalabels: {
				labels: {
					title: null,
				},
			},
		},
	],
}

const isDarkTheme = computed(() => themeStore.currentTheme === 'dark' || themeStore.currentTheme === 'coolBlue')

const chartOptions = computed(() => ({
	responsive: true,
	plugins: {
		legend: {
			position: 'top',
			labels: {
				boxWidth: 18,
				usePointStyle: false,
				color: isDarkTheme.value ? '#ffffff' : '#111827',
				font: {
					family: 'Lexend Deca',
				},
			},
			onClick: () => {},
		},
		datalabels: {
			labels: {
				title: null,
			},
		},
		tooltip: {
			enabled: true,
		},
	},
	scales: {
		x: {
			grid: {
				display: false,
				drawBorder: false,
				drawOnChartArea: true,
			},
			ticks: {
				display: true,
				color: isDarkTheme.value ? '#ffffff' : '#111827',
			},
		},
		y: {
			grid: {
				display: false,
				drawBorder: false,
				drawOnChartArea: true,
			},
			ticks: {
				display: true,
				color: isDarkTheme.value ? '#ffffff' : '#111827',
			},
		},
	},
	elements: {
		line: {
			borderWidth: 2,
		},
		point: {
			radius: 1,
		},
	},
}))
</script>
