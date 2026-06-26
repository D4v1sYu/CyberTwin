export function calculateRisk(assets, vulnerabilities, company) {
  const weights = {
    severity: { critical: 10, high: 7, medium: 4, low: 1 },
    assetCriticality: { critical: 1.5, high: 1.2, medium: 1.0, low: 0.6 },
    assetType: {
      database: 1.4,
      web_server: 1.3,
      business_app: 1.2,
      firewall: 1.1,
      router: 1.0,
      workstation: 0.8
    }
  }

  let rawScore = 0
  let breakdown = {
    byAsset: [],
    bySeverity: { critical: 0, high: 0, medium: 0, low: 0 },
    byType: {}
  }

  const openVulns = vulnerabilities.filter(v => v.status !== 'resolved')

  for (const asset of assets) {
    const assetVulns = openVulns.filter(v => v.assetId === asset.id)
    const critMult = weights.assetCriticality[asset.criticality] || 1.0
    const typeMult = weights.assetType[asset.type] || 1.0
    const internetBonus = asset.internetFacing ? 1.3 : 1.0

    let assetScore = 0
    for (const vuln of assetVulns) {
      const severityScore = weights.severity[vuln.severity] || 1
      const baseScore = severityScore * critMult * typeMult * internetBonus
      assetScore += baseScore
      breakdown.bySeverity[vuln.severity] = (breakdown.bySeverity[vuln.severity] || 0) + 1
    }

    rawScore += assetScore
    breakdown.byAsset.push({
      assetId: asset.id,
      assetName: asset.name,
      assetType: asset.type,
      score: Math.round(assetScore * 10) / 10,
      vulnerabilityCount: assetVulns.length
    })

    const typeKey = asset.type
    if (!breakdown.byType[typeKey]) breakdown.byType[typeKey] = { count: 0, score: 0 }
    breakdown.byType[typeKey].count++
    breakdown.byType[typeKey].score += assetScore
  }

  const employeeMultiplier = company.employees > 200 ? 1.2 : company.employees > 50 ? 1.1 : 1.0
  const exposedServicesMultiplier = 1 + (company.exposedServices.length * 0.05)
  rawScore = rawScore * employeeMultiplier * exposedServicesMultiplier

  const maxPossible = 200
  const normalizedScore = Math.min(100, Math.round((rawScore / maxPossible) * 100))

  let level, label, color
  if (normalizedScore >= 70) {
    level = 'critical'
    label = 'Critique'
    color = '#ef4444'
  } else if (normalizedScore >= 45) {
    level = 'high'
    label = 'Élevé'
    color = '#f97316'
  } else if (normalizedScore >= 20) {
    level = 'medium'
    label = 'Modéré'
    color = '#eab308'
  } else {
    level = 'low'
    label = 'Faible'
    color = '#22c55e'
  }

  const recommendations = generateRecommendations(breakdown, level, assets, openVulns)
  const trends = analyzeTrends(breakdown, assets, openVulns)

  return {
    score: normalizedScore,
    rawScore: Math.round(rawScore * 10) / 10,
    level,
    label,
    color,
    breakdown,
    recommendations,
    trends,
    assetsAnalyzed: assets.length,
    vulnerabilitiesFound: openVulns.length,
    criticalVulnerabilities: breakdown.bySeverity.critical || 0,
    calculatedAt: new Date()
  }
}

function generateRecommendations(breakdown, level, assets, vulns) {
  const recs = []

  const criticalVulns = vulns.filter(v => v.severity === 'critical')
  if (criticalVulns.length > 0) {
    recs.push({
      priority: 1,
      category: 'Urgence critique',
      icon: 'shield-alert',
      title: `Corriger ${criticalVulns.length} vulnérabilité(s) critique(s) immédiatement`,
      description: 'Ces vulnérabilités présentent un risque d\'exploitation immédiat et doivent être traitées en priorité absolue sous 48h.',
      effort: 'high',
      impact: 'critical'
    })
  }

  const internetAssets = assets.filter(a => a.internetFacing)
  if (internetAssets.length > 3) {
    recs.push({
      priority: 2,
      category: 'Réduction de surface d\'attaque',
      icon: 'globe',
      title: 'Réduire l\'exposition Internet des actifs',
      description: `${internetAssets.length} actifs sont directement exposés sur Internet. Évaluer la nécessité de chacun et mettre en place un reverse proxy / WAF.`,
      effort: 'medium',
      impact: 'high'
    })
  }

  const outdatedAssets = assets.filter(a => {
    if (!a.lastPatch) return true
    const patchDate = new Date(a.lastPatch)
    const monthsAgo = (Date.now() - patchDate.getTime()) / (1000 * 60 * 60 * 24 * 30)
    return monthsAgo > 3
  })
  if (outdatedAssets.length > 0) {
    recs.push({
      priority: 3,
      category: 'Gestion des patchs',
      icon: 'refresh-cw',
      title: `Mettre à jour ${outdatedAssets.length} actif(s) non patchés depuis 3+ mois`,
      description: 'Établir un calendrier de patching mensuel et automatiser les mises à jour de sécurité sur les systèmes compatibles.',
      effort: 'medium',
      impact: 'high'
    })
  }

  if (breakdown.bySeverity.critical > 0 || breakdown.bySeverity.high > 2) {
    recs.push({
      priority: 4,
      category: 'Authentification',
      icon: 'key',
      title: 'Déployer l\'authentification multifacteur (MFA)',
      description: 'Activer le MFA sur tous les accès distants, VPN, webmail et interfaces d\'administration pour limiter les impacts en cas de compromission d\'identifiants.',
      effort: 'low',
      impact: 'high'
    })
  }

  recs.push({
    priority: 5,
    category: 'Continuité d\'activité',
    icon: 'hard-drive',
    title: 'Tester et automatiser le plan de sauvegarde 3-2-1',
    description: 'Vérifier que les sauvegardes sont chiffrées, stockées hors-site et testées trimestriellement. Documenter le RTO/RPO cible.',
    effort: 'medium',
    impact: 'medium'
  })

  recs.push({
    priority: 6,
    category: 'Sensibilisation',
    icon: 'users',
    title: 'Programme de formation cybersécurité employés',
    description: 'Organiser des sessions de sensibilisation au phishing, aux mots de passe et à la gestion des incidents. Simuler des attaques de phishing régulièrement.',
    effort: 'low',
    impact: 'medium'
  })

  return recs
}

function analyzeTrends(breakdown, assets, vulns) {
  const avgCvss = vulns.length > 0
    ? Math.round((vulns.reduce((acc, v) => acc + (v.cvss || 5), 0) / vulns.length) * 10) / 10
    : 0

  const criticalAssets = assets.filter(a => a.criticality === 'critical').length
  const criticalAssetsWithVulns = assets.filter(a =>
    a.criticality === 'critical' && vulns.some(v => v.assetId === a.id)
  ).length

  return {
    averageCvss: avgCvss,
    criticalAssetsExposed: criticalAssetsWithVulns,
    totalCriticalAssets: criticalAssets,
    vulnerabilityDensity: assets.length > 0 ? Math.round((vulns.length / assets.length) * 10) / 10 : 0,
    mostAffectedType: getMostAffectedType(breakdown)
  }
}

function getMostAffectedType(breakdown) {
  let maxScore = 0
  let maxType = null
  for (const [type, data] of Object.entries(breakdown.byType)) {
    if (data.score > maxScore) {
      maxScore = data.score
      maxType = type
    }
  }
  return maxType
}
